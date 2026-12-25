import { DurableObject } from 'cloudflare:workers'
import { LIST, MAX_BATCH, MAX_CHANGES, MAX_EVENTS, accessOf, isDelete, isNewer, keyOf, listIdFor, wellFormed } from '../public/rules.js'
import { cover as wrapUp, hostCover, isCover, listCover, uncover } from '../public/cover.js'
import { SEGMENT, SEGMENT_BYTES, isGone, leaf, listOf, nameOf, newEpoch, proofs, readSegment, receiptFor, sealUp, sha, validEpoch } from '../public/record.js'
import { getPublicKey, verifyEvent } from '../public/vendor/sign.js'

const reply = (status, body) => Response.json(body, { status, headers: { 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' } })
const MAX_BODY = 1_000_000, SEAL_AFTER = 10 * 60_000, GIVE_BYTES = 1_000_000

// The copy of the page on GitHub may use this host too. Nobody else's page may: it would let any site make its visitors' browsers save things here.
const COPY = 'https://noraa-consulting.github.io'

const sameHost = (a, b) => { try { return new URL(a).host === new URL(b).host } catch { return false } } // some pages send the word “null”

export default {
  async fetch(request, env) {
    const from = request.headers.get('Origin')
    if (from && from !== COPY && !sameHost(from, request.url)) return reply(403, { error: 'no access' })
    if (from !== COPY) return handle(request, env)
    const may = { 'Access-Control-Allow-Origin': COPY, 'Access-Control-Allow-Methods': 'GET, POST, PUT', 'Access-Control-Allow-Headers': 'Authorization, Content-Type', 'Access-Control-Max-Age': '86400', Vary: 'Origin' }
    if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: may })
    const res = await handle(request, env)
    if (res.status === 101) return res
    return new Response(res.body, { status: res.status, headers: { ...Object.fromEntries(res.headers), ...may } })
  },
}

async function handle(request, env) {
  const { pathname } = new URL(request.url), who = request.headers.get('CF-Connecting-IP') ?? 'local'
  const allowed = async what => (await env.WRITES.limit({ key: `${what}:${who}` })).success
  const body = async () => {
    if (Number(request.headers.get('Content-Length') ?? Infinity) > MAX_BODY) return null
    try { return await request.json() } catch { return null }
  }
  const record = env.RECORD.get(env.RECORD.idFromName('record'))
  const answer = ({ status, ...rest }) => reply(status, rest)

  if (pathname === '/api/room') {
    if (request.headers.get('Upgrade') !== 'websocket') return reply(426, { error: 'not allowed' })
    if (!await allowed('room')) return reply(429, { error: 'slow down' })
    return env.ROOM.get(env.ROOM.idFromName('room')).fetch(request)
  }
  if (pathname === '/api/pieces') {
    if (request.method !== 'POST' && request.method !== 'PUT') return reply(405, { error: 'not allowed' })
    if (!await allowed('pieces')) return reply(429, { error: 'slow down' })
    const sent = await body()
    if (!sent) return reply(400, { error: 'bad request' })
    return answer(request.method === 'POST' ? await record.swap(sent.have, sent.room) : await record.takeBack(sent.segments))
  }

  if (pathname === '/api/numbers') return request.method === 'GET' ? answer(await record.numbers()) : reply(405, { error: 'not allowed' })

  const [, id] = pathname.match(/^\/api\/lists\/([0-9a-f]{32})$/) ?? []
  if (!id) return reply(404, { error: 'not found' })
  const token = request.headers.get('Authorization')?.match(/^Bearer ([\w-]{43})$/)?.[1]
  if (!token) return reply(403, { error: 'no access' })
  if (request.method === 'GET') return answer(await record.read(id, token))
  if (request.method === 'POST') {
    if (!await allowed('save')) return reply(429, { error: 'slow down' })
    const events = (await body())?.events
    if (!Array.isArray(events) || !events.length || events.length > MAX_BATCH) return reply(400, { error: 'bad request' })
    return answer(await record.save(id, token, events))
  }
  return reply(405, { error: 'not allowed' })
}

// The host's full copy. There is one, and it handles one save at a time, so every change to every list has one order.
// It only ever sees scrambled content, public keys and signatures.
export class Record extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env)
    this.sql = ctx.storage.sql
    // The key that signs segments is kept apart from the storage. Lose the storage and it can still recognise its own segments.
    this.key = /^[0-9a-f]{64}$/.test(env.HOST_KEY ?? '') ? Uint8Array.from(env.HOST_KEY.match(/../g), h => parseInt(h, 16)) : null
    if (!this.key) return
    this.host = getPublicKey(this.key)
    this.cover = hostCover(env.HOST_KEY)
    // number and place are empty until an entry's segment is sealed.
    this.sql.exec(`CREATE TABLE IF NOT EXISTS entries (seq INTEGER PRIMARY KEY AUTOINCREMENT, epoch TEXT NOT NULL, number INTEGER, place INTEGER, path TEXT, list TEXT NOT NULL, key TEXT NOT NULL, id TEXT NOT NULL, event TEXT NOT NULL)`)
    this.sql.exec(`CREATE INDEX IF NOT EXISTS by_list ON entries (list, key)`)
    this.sql.exec(`CREATE INDEX IF NOT EXISTS by_segment ON entries (epoch, number, place)`)
    this.sql.exec(`CREATE TABLE IF NOT EXISTS segments (epoch TEXT NOT NULL, number INTEGER NOT NULL, seal TEXT NOT NULL, bytes INTEGER NOT NULL, copies INTEGER NOT NULL DEFAULT 0, PRIMARY KEY (epoch, number))`)
    this.sql.exec(`CREATE TABLE IF NOT EXISTS lists (list TEXT PRIMARY KEY, token TEXT, voided TEXT)`)
    // The key that covers a list's entries. It comes from the access code, so it's only known once someone with the link has visited.
    if (!this.rows(`SELECT 1 FROM pragma_table_info('lists') WHERE name = 'cover'`).length) this.sql.exec('ALTER TABLE lists ADD COLUMN cover TEXT')
    this.sql.exec(`CREATE INDEX IF NOT EXISTS erased ON entries (epoch, number) WHERE key = ''`)
    this.sql.exec(`CREATE TABLE IF NOT EXISTS meta (key TEXT PRIMARY KEY, value TEXT NOT NULL)`)
    this.epoch = this.rows(`SELECT value FROM meta WHERE key = 'epoch'`)[0]?.value
    if (!this.epoch) this.sql.exec(`INSERT INTO meta VALUES ('epoch', ?)`, this.epoch = newEpoch())
    this.count = this.rows('SELECT COUNT(*) AS n FROM entries WHERE epoch = ?', this.epoch)[0].n // how many are in line
    for (const { list } of this.rows('SELECT DISTINCT l.list FROM lists l JOIN entries e ON e.list = l.list WHERE l.voided IS NOT NULL AND e.key != \'\' GROUP BY l.list HAVING COUNT(*) > 1')) this.erase(list)
  }

  rows(query, ...values) { return this.sql.exec(query, ...values).toArray() }
  inside(text) { const e = JSON.parse(text); return isGone(e) ? null : uncover(e, { host: this.cover }) }
  list(id) { return this.rows('SELECT token, voided, cover FROM lists WHERE list = ?', id)[0] }

  // Lists made before the shared record lived one to an object. Each is copied in, in order, the first time it's asked for.
  async bring(id) {
    const old = await this.env.LISTS.get(this.env.LISTS.idFromName(id)).export()
    if (!old || this.list(id)) return
    for (const e of old.events) this.write(e)
    if (old.deleted) this.write(old.deleted)
    this.sql.exec('INSERT OR REPLACE INTO lists (list, token, voided) VALUES (?, ?, ?)', id, old.token, old.deleted ? JSON.stringify(old.deleted) : null)
    await this.sealSoon()
  }

  // Adds an entry to the end of the line, and says which place it got.
  write(e) { this.sql.exec('INSERT INTO entries (epoch, list, key, id, event) VALUES (?, ?, ?, ?, ?)', this.epoch, listOf(e), keyOf(e), e.id, JSON.stringify(e)); return this.count++ }
  // Someone with the link is here, so the list's entries can be covered from now on.
  learn(id, token) { if (!this.list(id)?.cover) this.sql.exec('UPDATE lists SET cover = ? WHERE list = ?', listCover(token), id) }

  async read(id, token) {
    if (!this.key) return { status: 503 }
    if (!this.list(id)) await this.bring(id)
    const list = this.list(id)
    if (!list) return { status: 404 }
    if (list.token && list.token !== sha(token)) return { status: 403 }
    if (list.voided) return { status: 410, deleted: JSON.parse(list.voided) } // signed by the owner, so browsers can check it
    this.learn(id, token)
    // Replays the list from the start. The newest version of each entry counts, from the first time it was recorded.
    const newest = new Map()
    for (const r of this.rows('SELECT epoch, number, place, path, key, id, event FROM entries WHERE list = ? ORDER BY epoch, number IS NULL, number, place, seq', id)) {
      const e = this.inside(r.event), old = newest.get(r.key)
      if (!e) continue
      if (old && !isNewer(e, old.e)) continue
      newest.delete(r.key); newest.set(r.key, { e, r })
    }
    const events = [], places = [], seals = {}
    for (const { r } of newest.values()) {
      events.push(JSON.parse(r.event)) // sealed ones go out covered, exactly as they were sealed
      places.push(r.number === null ? null : { in: `${r.epoch}/${r.number}`, i: r.place, path: JSON.parse(r.path) })
      if (r.number !== null) seals[`${r.epoch}/${r.number}`] ??= JSON.parse(this.rows('SELECT seal FROM segments WHERE epoch = ? AND number = ?', r.epoch, r.number)[0].seal)
    }
    return { status: 200, host: this.host, epoch: this.epoch, events, places, seals }
  }

  async save(id, token, incoming) {
    if (!this.key) return { status: 503 }
    const events = []
    for (const e of incoming) {
      const ownerId = typeof e?.pubkey === 'string' ? await listIdFor(e.pubkey) : null
      const clean = e && { id: e.id, pubkey: e.pubkey, created_at: e.created_at, kind: e.kind, tags: e.tags, content: e.content, sig: e.sig }
      if (!wellFormed(clean, id, ownerId) || !verifyEvent(clean)) return { status: 400, error: 'invalid event' }
      events.push(clean)
    }
    if (!this.list(id)) await this.bring(id)
    const code = sha(token)

    // No awaits from here until everything is written, so nothing else can run in between.
    let list = this.list(id)
    if (!list) {
      // Creating a list, or restoring one from a backup, needs its owner-signed title.
      if (events[0].kind !== LIST) return { status: 404 }
      if (accessOf(events[0]) && accessOf(events[0]) !== code) return { status: 403 }
    } else if (list.token && list.token !== code) return { status: 403 }
    if (list?.voided) return { status: 410, deleted: JSON.parse(list.voided) }

    let { keys, changes } = this.rows('SELECT COUNT(DISTINCT key) AS keys, COUNT(*) AS changes FROM entries WHERE list = ?', id)[0]
    let saved = 0, voided = null, status = 200
    const receipts = []
    for (const e of events) {
      const old = this.rows('SELECT event FROM entries WHERE list = ? AND key = ?', id, keyOf(e)).map(r => this.inside(r.event)).filter(Boolean)
      if (old.some(o => o.id === e.id || !isNewer(e, o))) continue
      if (!isDelete(e) && ((!old.length && ++keys > MAX_EVENTS) || ++changes > MAX_CHANGES)) { status = 409; break }
      receipts.push(receiptFor(e.id, { epoch: this.epoch, place: this.write(e) }, this.key))
      saved++
      if (isDelete(e)) { voided = e; break }
    }
    if (saved) { this.settle(id); this.learn(id, token) }
    if (voided) await this.env.LISTS.get(this.env.LISTS.idFromName(id)).close(voided)
    if (saved) await this.sealSoon()
    return status === 200 ? { status, saved, receipts } : { status, error: 'list is full' }
  }

  // Works out who may open a list, and whether it's closed, from what its owner signed.
  settle(id) {
    const titles = this.rows(`SELECT event FROM entries WHERE list = ? AND key LIKE '${LIST}:%'`, id).map(r => this.inside(r.event)).filter(Boolean)
    if (!titles.length) return
    const gone = titles.find(isDelete), newest = titles.reduce((a, b) => (isNewer(b, a) ? b : a))
    const now = this.list(id)
    this.sql.exec('INSERT OR REPLACE INTO lists (list, token, voided, cover) VALUES (?, ?, ?, ?)', id, accessOf(newest) ?? now?.token ?? null, gone ? JSON.stringify(gone) : null, now?.cover ?? null)
    if (gone) this.erase(id)
  }

  // A closed list's contents are dropped. Only fingerprints stay, so the seals over the segments they were in can still be checked.
  erase(id) {
    const cover = this.list(id)?.cover, touched = new Set()
    for (const r of this.rows(`SELECT seq, epoch, number, event FROM entries WHERE list = ? AND key != ''`, id)) {
      const kept = JSON.parse(r.event), e = this.inside(r.event)
      if (e && isDelete(e)) continue
      this.sql.exec(`UPDATE entries SET key = '', event = ? WHERE seq = ?`, JSON.stringify({ l: id, gone: leaf(r.number === null && cover ? this.wrap(kept, cover) : kept) }), r.seq)
      if (r.number !== null) touched.add(nameOf(r))
    }
    for (const name of touched) { const [epoch, number] = name.split('/'); this.sql.exec('UPDATE segments SET bytes = (SELECT SUM(LENGTH(event)) FROM entries WHERE epoch = ?1 AND number = ?2) WHERE epoch = ?1 AND number = ?2', epoch, Number(number)) }
  }
  wrap(e, cover) { return cover ? wrapUp(e, { list: cover, host: this.cover }) : e }

  async sealSoon() {
    while (this.seal(false));
    if (this.rows('SELECT 1 FROM entries WHERE number IS NULL LIMIT 1').length && await this.ctx.storage.getAlarm() === null) await this.ctx.storage.setAlarm(Date.now() + (Number(this.env.SEAL_AFTER_MS) || SEAL_AFTER))
  }
  async alarm() { if (this.key) while (this.seal(true)); }

  // Closes off the waiting entries as the next segment, once there are enough of them or they've waited long enough.
  seal(evenIfSmall) {
    const waiting = []; let bytes = 0, full = false
    for (const r of this.rows('SELECT e.seq, e.event, l.cover FROM entries e LEFT JOIN lists l ON l.list = e.list WHERE e.number IS NULL ORDER BY e.seq LIMIT ?', SEGMENT)) {
      const e = JSON.parse(r.event)
      if (!isGone(e)) r.event = JSON.stringify(this.wrap(e, r.cover))
      if (waiting.length && bytes + r.event.length > SEGMENT_BYTES) { full = true; break }
      waiting.push(r); bytes += r.event.length
    }
    if (!waiting.length || !(evenIfSmall || full || waiting.length === SEGMENT)) return false
    const last = this.rows('SELECT number, seal FROM segments WHERE epoch = ? ORDER BY number DESC LIMIT 1', this.epoch)[0]
    const number = last ? last.number + 1 : 0, entries = waiting.map(r => JSON.parse(r.event)), paths = proofs(entries)
    const start = this.rows('SELECT COUNT(*) AS n FROM entries WHERE epoch = ? AND number IS NOT NULL', this.epoch)[0].n
    const seal = sealUp(entries, { epoch: this.epoch, number, before: last ? JSON.parse(last.seal).id : '', start }, this.key)
    this.sql.exec('INSERT INTO segments (epoch, number, seal, bytes) VALUES (?, ?, ?, ?)', this.epoch, number, JSON.stringify(seal), bytes)
    waiting.forEach((r, i) => this.sql.exec('UPDATE entries SET number = ?, place = ?, path = ?, event = ? WHERE seq = ?', number, i, JSON.stringify(paths[i]), r.event, r.seq))
    return true
  }

  // Totals for the whole site, from what's already stored. Worked out once a day and rounded down, so watching them
  // doesn't show when someone used the site. Picked gifts are left out on purpose: they could spoil a surprise.
  async numbers() {
    if (!this.key) return { status: 503 }
    const day = new Date().toISOString().slice(0, 10), kept = this.rows(`SELECT value FROM meta WHERE key = 'numbers'`)[0]
    let now = kept && JSON.parse(kept.value)
    if (now?.day !== day) {
      const one = query => Number(Object.values(this.rows(query)[0])[0] ?? 0), down = (n, step) => n - n % step
      now = {
        day, lists: down(one('SELECT COUNT(*) FROM lists WHERE voided IS NULL'), 10), closed: down(one('SELECT COUNT(*) FROM lists WHERE voided IS NOT NULL'), 10),
        changes: down(one('SELECT COUNT(*) FROM entries WHERE number IS NOT NULL'), 100), segments: one('SELECT COUNT(*) FROM segments'),
        bytes: one('SELECT SUM(bytes) FROM segments'), copies: one('SELECT SUM(copies) FROM segments'), epochs: one('SELECT COUNT(DISTINCT epoch) FROM segments'),
      }
      this.sql.exec(`INSERT OR REPLACE INTO meta VALUES ('numbers', ?)`, JSON.stringify(now))
    }
    return { status: 200, ...now }
  }

  // A visitor says which segments they hold. They get the ones with the fewest copies, newest first,
  // and are asked for any that the host has lost.
  async swap(have, room) {
    if (!this.key) return { status: 503 }
    if (!Array.isArray(have) || have.length > 200 || !have.every(h => Array.isArray(h) && validEpoch(h[0]) && Array.isArray(h[1]) && h[1].length <= 20_000 && h[1].every(n => Number.isSafeInteger(n) && n >= 0))) return { status: 400, error: 'bad request' }
    const held = new Set(have.flatMap(([epoch, numbers]) => numbers.map(number => nameOf({ epoch, number }))))
    const known = new Set(), give = [], want = []
    for (const [epoch] of have) for (const r of this.rows('SELECT number FROM segments WHERE epoch = ?', epoch)) known.add(nameOf({ epoch, number: r.number }))
    // Also ask again for segments that came back with holes in them, unless the list was really closed.
    const holes = new Set(this.rows(`SELECT DISTINCT e.epoch, e.number FROM entries e LEFT JOIN lists l ON l.list = e.list WHERE e.key = '' AND e.number IS NOT NULL AND l.voided IS NULL`).map(nameOf))
    for (const name of held) if ((!known.has(name) || holes.has(name)) && want.push(name) >= 500) break
    let left = Math.min(Number(room) || 0, GIVE_BYTES)
    for (const s of this.sql.exec('SELECT epoch, number, seal, bytes FROM segments ORDER BY copies, epoch DESC, number DESC LIMIT ?', held.size + 200).toArray()) {
      if (held.has(nameOf(s)) || holes.has(nameOf(s)) || s.bytes > left) continue
      left -= s.bytes
      give.push({ seal: JSON.parse(s.seal), entries: this.rows('SELECT event FROM entries WHERE epoch = ? AND number = ? ORDER BY place', s.epoch, s.number).map(r => JSON.parse(r.event)) })
      this.sql.exec('UPDATE segments SET copies = copies + 1 WHERE epoch = ? AND number = ?', s.epoch, s.number)
      if (left < 500) break
    }
    const head = this.rows('SELECT seal FROM segments ORDER BY epoch DESC, number DESC LIMIT 1')[0]
    return { status: 200, host: this.host, head: head ? JSON.parse(head.seal) : null, give, want }
  }

  // Puts back segments the host has lost. Its own signature on each one is what makes a stranger's copy safe to accept.
  async takeBack(segments) {
    if (!this.key) return { status: 503 }
    if (!Array.isArray(segments) || !segments.length || segments.length > 200) return { status: 400, error: 'bad request' }
    let restored = 0
    const lists = new Set()
    for (const s of segments) {
      const says = readSegment(s, this.host)
      if (!says) return { status: 400, error: 'not ours' }
      const inside = s.entries.map(e => (isGone(e) ? null : uncover(e, { host: this.cover }))), keyFor = i => (inside[i] ? keyOf(inside[i]) : ''), idFor = i => inside[i]?.id ?? ''
      const paths = proofs(s.entries), texts = s.entries.map(e => JSON.stringify(isGone(e) ? { l: e.l, gone: e.gone } : isCover(e) ? { l: e.l, b: e.b } : { id: e.id, pubkey: e.pubkey, created_at: e.created_at, kind: e.kind, tags: e.tags, content: e.content, sig: e.sig }))
      if (this.rows('SELECT 1 FROM segments WHERE epoch = ? AND number = ?', says.epoch, says.number).length) {
        // We have it. Fill any holes, except for lists that were closed.
        for (const r of this.rows(`SELECT e.seq, e.place, e.list FROM entries e LEFT JOIN lists l ON l.list = e.list WHERE e.epoch = ? AND e.number = ? AND e.key = '' AND l.voided IS NULL`, says.epoch, says.number)) {
          if (!inside[r.place]) continue
          this.sql.exec('UPDATE entries SET key = ?, id = ?, event = ? WHERE seq = ?', keyFor(r.place), idFor(r.place), texts[r.place], r.seq)
          if (inside[r.place].kind === LIST) lists.add(r.list)
        }
        continue
      }
      this.sql.exec('INSERT INTO segments (epoch, number, seal, bytes, copies) VALUES (?, ?, ?, ?, 1)', says.epoch, says.number, JSON.stringify(s.seal), texts.reduce((n, t) => n + t.length, 0))
      s.entries.forEach((e, i) => {
        this.sql.exec('INSERT INTO entries (epoch, number, place, path, list, key, id, event) VALUES (?, ?, ?, ?, ?, ?, ?, ?)', says.epoch, says.number, i, JSON.stringify(paths[i]), listOf(e), keyFor(i), idFor(i), texts[i])
        if (inside[i]?.kind === LIST) lists.add(listOf(e))
      })
      restored++
    }
    for (const id of lists) this.settle(id)
    return { status: 200, restored }
  }
}

// Passes notes between visitors who have the site open, so they can help each other when the host can't.
// They never connect directly, which would show them each other's internet addresses. Nothing here is stored.
export class Room extends DurableObject {
  async fetch() {
    if (this.ctx.getWebSockets().length >= 5000) return new Response(null, { status: 503 })
    const [client, server] = Object.values(new WebSocketPair()), id = crypto.randomUUID()
    this.ctx.acceptWebSocket(server, [id])
    server.serializeAttachment({ id, since: Date.now(), notes: 0 })
    return new Response(null, { status: 101, webSocket: client })
  }
  webSocketMessage(ws, text) {
    const me = ws.deserializeAttachment()
    if (Date.now() - me.since > 60_000) { me.since = Date.now(); me.notes = 0 }
    me.notes++
    ws.serializeAttachment(me)
    if (typeof text !== 'string' || text.length > 300_000 || me.notes > 120) return
    let note
    try { note = JSON.parse(text) } catch { return }
    const send = (to, what) => { try { to.send(JSON.stringify(what)) } catch { /* they left */ } }
    const some = n => { const all = this.ctx.getWebSockets().filter(w => w !== ws); for (let i = 0; i < Math.min(n, all.length); i++) { const j = i + Math.floor(Math.random() * (all.length - i)); [all[i], all[j]] = [all[j], all[i]] } return all.slice(0, n) }
    if (note?.t === 'ask' && /^[0-9a-f]{32}$/.test(note.list)) for (const w of some(50)) send(w, { t: 'ask', list: note.list, from: me.id })
    else if (note?.t === 'head' && note.seal) for (const w of some(10)) send(w, { t: 'head', seal: note.seal, from: me.id })
    else if ((note?.t === 'answer' || note?.t === 'seal') && typeof note.to === 'string') for (const w of this.ctx.getWebSockets(note.to)) send(w, note.t === 'seal' ? { t: 'seal', seal: note.seal } : { t: 'answer', list: note.list, parts: note.parts })
  }
  webSocketClose(ws) { try { ws.close() } catch { /* already closed */ } }
}

// Lists made before the shared record. Kept only so they can be copied into it.
export class GiftList extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env)
    this.sql = ctx.storage.sql
    this.ready = this.sql.exec(`SELECT 1 FROM sqlite_master WHERE name = 'events'`).toArray().length > 0
  }
  meta(key) { return this.sql.exec('SELECT value FROM meta WHERE key = ?', key).toArray()[0]?.value }
  async export() {
    if (!this.ready) return null
    const deleted = this.meta('deleted')
    return { token: this.meta('token'), deleted: deleted ? JSON.parse(deleted) : null, events: this.sql.exec(`SELECT event FROM events WHERE key NOT LIKE '37575:%' ORDER BY seq`).toArray().map(r => JSON.parse(r.event)) }
  }
  async close(deleted) {
    if (!this.ready) return
    this.sql.exec('DELETE FROM events')
    this.sql.exec(`INSERT OR REPLACE INTO meta VALUES ('deleted', ?)`, JSON.stringify(deleted))
  }
}
