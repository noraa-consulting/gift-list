import { DurableObject } from 'cloudflare:workers'
import { LIST, MAX_BATCH, MAX_CHANGES, MAX_EVENTS, accessOf, isDelete, isNewer, keyOf, listIdFor, newestOf, wellFormed } from '../public/rules.js'
import { cover as wrapUp, coveredSize, hostCover, listCover, uncover } from '../public/cover.js'
import { SEGMENT, SEGMENT_BYTES, bare, fromHex, isGone, leaf, listOf, nameOf, newEpoch, proofs, readSegment, receiptFor, sealUp, sha, validEpoch } from '../public/record.js'
import { getPublicKey, verifyEvent } from '../public/vendor/sign.js'
import { COPY as SECOND } from '../public/where.js'

const reply = (status, body) => Response.json(body, { status, headers: { 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' } })
const MAX_BODY = 1_000_000, SEAL_AFTER = 10 * 60_000, GIVE_BYTES = 1_000_000, MAX_HELD = 10_000

// The copy of the page on GitHub may use this host too. Nobody else's page may: it would let any site make its visitors' browsers save things here.
const COPY = new URL(SECOND).origin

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
    this.key = /^[0-9a-f]{64}$/.test(env.HOST_KEY ?? '') ? fromHex(env.HOST_KEY) : null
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
    this.sql.exec(`CREATE INDEX IF NOT EXISTS unsealed ON entries (seq) WHERE number IS NULL`)
    this.sql.exec(`CREATE INDEX IF NOT EXISTS erased ON entries (epoch, number) WHERE key = ''`)
    this.sql.exec(`CREATE TABLE IF NOT EXISTS meta (key TEXT PRIMARY KEY, value TEXT NOT NULL)`)
    this.epoch = this.rows(`SELECT value FROM meta WHERE key = 'epoch'`)[0]?.value
    if (!this.epoch) this.sql.exec(`INSERT INTO meta VALUES ('epoch', ?)`, this.epoch = newEpoch())
    this.count = this.sealed() + this.rows('SELECT COUNT(*) AS n FROM entries WHERE number IS NULL')[0].n // how many are in line
    // Lists closed before contents were erased. Once is enough: erase() handles the rest as they happen.
    if (!this.rows(`SELECT 1 FROM meta WHERE key = 'erased'`).length) {
      for (const { list } of this.rows('SELECT list FROM lists WHERE voided IS NOT NULL')) this.erase(list)
      this.sql.exec(`INSERT INTO meta VALUES ('erased', '1')`)
    }
  }

  rows(query, ...values) { return this.sql.exec(query, ...values).toArray() }
  open(e) { return uncover(e, { host: this.cover }) }
  inside(text) { return this.open(JSON.parse(text)) }
  // This chapter's newest seal, and how many entries are sealed in it.
  lastSeal() { const s = this.rows('SELECT number, seal FROM segments WHERE epoch = ? ORDER BY number DESC LIMIT 1', this.epoch)[0]; return s && { number: s.number, id: JSON.parse(s.seal).id, says: JSON.parse(JSON.parse(s.seal).content) } }
  sealed(last = this.lastSeal()) {
    if (!last) return 0
    return last.says.start !== undefined ? last.says.start + last.says.size : this.rows('SELECT COUNT(*) AS n FROM entries WHERE epoch = ? AND number IS NOT NULL', this.epoch)[0].n // older seals don't say
  }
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
  // Someone with the link is here, so the list's entries can be covered from now on. Only a code the owner vouched for counts:
  // a stranger's would lock everyone else out.
  learn(id, token) { const l = this.list(id); if (l && !l.cover && l.token === sha(token)) this.sql.exec('UPDATE lists SET cover = ? WHERE list = ?', listCover(token), id) }

  async read(id, token) {
    if (!this.key) return { status: 503 }
    if (!this.list(id)) await this.bring(id)
    if (!this.list(id)) this.settle(id)
    const list = this.list(id)
    if (!list) return { status: 404 }
    if (list.token && list.token !== sha(token)) return { status: 403 }
    if (list.voided) return { status: 410, deleted: JSON.parse(list.voided) } // signed by the owner, so browsers can check it
    this.learn(id, token)
    // Replays the list from the start. The newest version of each entry counts, from the first time it was recorded.
    const rows = this.rows('SELECT epoch, number, place, path, event FROM entries WHERE list = ? ORDER BY epoch, number IS NULL, number, place, seq', id).map(r => ({ r, e: this.inside(r.event) })).filter(x => x.e)
    const events = [], places = [], seals = {}
    for (const { r } of newestOf(rows, x => x.e)) {
      events.push(JSON.parse(r.event)) // sealed ones go out covered, exactly as they were sealed
      places.push(r.number === null ? null : { in: nameOf(r), i: r.place, path: JSON.parse(r.path) })
      if (r.number !== null) seals[nameOf(r)] ??= JSON.parse(this.rows('SELECT seal FROM segments WHERE epoch = ? AND number = ?', r.epoch, r.number)[0].seal)
    }
    return { status: 200, host: this.host, epoch: this.epoch, events, places, seals }
  }

  async save(id, token, incoming) {
    if (!this.key) return { status: 503 }
    const events = []
    for (const e of incoming) {
      const ownerId = typeof e?.pubkey === 'string' ? await listIdFor(e.pubkey) : null
      const clean = e && bare(e)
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
    if (saved) { if (events.some(e => e.kind === LIST)) this.settle(id); this.learn(id, token) }
    if (voided) await this.env.LISTS.get(this.env.LISTS.idFromName(id)).close(voided)
    if (saved) await this.sealSoon()
    return { status, saved, receipts, ...(status !== 200 && { error: 'list is full' }) }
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
      this.sql.exec(`UPDATE entries SET key = '', event = ? WHERE seq = ?`, JSON.stringify({ l: id, gone: leaf(r.number === null ? this.wrap(kept, cover) : kept) }), r.seq)
      if (r.number !== null) touched.add(nameOf(r))
    }
    for (const name of touched) { const [epoch, number] = name.split('/'); this.sql.exec('UPDATE segments SET bytes = (SELECT SUM(LENGTH(event)) FROM entries WHERE epoch = ?1 AND number = ?2) WHERE epoch = ?1 AND number = ?2', epoch, Number(number)) }
  }
  wrap(e, cover) { return cover ? wrapUp(e, { list: cover, host: this.cover }) : e }

  async sealSoon() {
    while (this.seal(false));
    if (this.rows('SELECT 1 FROM entries WHERE number IS NULL ORDER BY seq LIMIT 1').length && await this.ctx.storage.getAlarm() === null) await this.ctx.storage.setAlarm(Date.now() + (Number(this.env.SEAL_AFTER_MS) || SEAL_AFTER))
  }
  async alarm() { if (this.key) while (this.seal(true)); }

  // Closes off the waiting entries as the next segment, once there are enough of them or they've waited long enough.
  seal(evenIfSmall) {
    const waiting = []; let bytes = 0, full = false
    for (const r of this.rows('SELECT e.seq, e.event, l.cover FROM entries e LEFT JOIN lists l ON l.list = e.list WHERE e.number IS NULL ORDER BY e.seq LIMIT ?', SEGMENT)) {
      const e = JSON.parse(r.event), size = r.cover && !isGone(e) ? coveredSize(r.event) : r.event.length
      if (waiting.length && bytes + size > SEGMENT_BYTES) { full = true; break }
      waiting.push({ seq: r.seq, e, cover: r.cover }); bytes += size
    }
    if (!waiting.length || !(evenIfSmall || full || waiting.length === SEGMENT)) return false
    const last = this.lastSeal(), number = last ? last.number + 1 : 0
    const entries = waiting.map(({ e, cover }) => (isGone(e) ? e : this.wrap(e, cover))), paths = proofs(entries)
    const seal = sealUp(entries, { epoch: this.epoch, number, before: last?.id ?? '', start: this.sealed(last) }, this.key)
    this.sql.exec('INSERT INTO segments (epoch, number, seal, bytes) VALUES (?, ?, ?, ?)', this.epoch, number, JSON.stringify(seal), bytes)
    waiting.forEach((r, i) => this.sql.exec('UPDATE entries SET number = ?, place = ?, path = ?, event = ? WHERE seq = ?', number, i, JSON.stringify(paths[i]), JSON.stringify(entries[i]), r.seq))
    return true
  }

  // Totals for the whole site, from what's already stored. Worked out once a day and rounded down, so watching them
  // doesn't show when someone used the site. Picked gifts are left out on purpose: they could spoil a surprise.
  async numbers() {
    if (!this.key) return { status: 503 }
    const day = new Date().toISOString().slice(0, 10), kept = this.rows(`SELECT value FROM meta WHERE key = 'numbers'`)[0]
    let now = kept && JSON.parse(kept.value)
    if (now?.day !== day || now.fewest === undefined) {
      const one = query => Number(Object.values(this.rows(query)[0])[0] ?? 0), down = (n, step) => n - n % step
      now = {
        day, lists: down(one('SELECT COUNT(*) FROM lists WHERE voided IS NULL'), 10), closed: down(one('SELECT COUNT(*) FROM lists WHERE voided IS NOT NULL'), 10),
        changes: down(one('SELECT COUNT(*) FROM entries WHERE number IS NOT NULL'), 100), segments: one('SELECT COUNT(*) FROM segments'),
        bytes: one('SELECT SUM(bytes) FROM segments'), copies: one('SELECT SUM(copies) FROM segments'), fewest: one('SELECT MIN(copies) FROM segments'), epochs: one('SELECT COUNT(DISTINCT epoch) FROM segments'),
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
    const names = new Set(), held = [], give = [], want = []
    // Repeats don't count, and no device can hold more than this many in 5 MB. Each one costs a lookup that everyone else waits for.
    for (const [epoch, numbers] of have) for (const number of numbers) { const name = nameOf({ epoch, number }); if (names.size < MAX_HELD && !names.has(name)) { names.add(name); held.push({ epoch, number }) } }
    const known = s => this.rows('SELECT 1 FROM segments WHERE epoch = ? AND number = ?', s.epoch, s.number).length > 0
    // A segment that came back with holes in it, though the list they belong to was never really closed.
    const holed = s => this.rows(`SELECT 1 FROM entries e LEFT JOIN lists l ON l.list = e.list WHERE e.key = '' AND e.epoch = ? AND e.number = ? AND l.voided IS NULL LIMIT 1`, s.epoch, s.number).length > 0
    for (const s of held) if ((!known(s) || holed(s)) && want.push(nameOf(s)) >= 500) break
    let left = Math.min(Number(room) || 0, GIVE_BYTES)
    if (left > 0) for (const s of this.rows('SELECT epoch, number, seal, bytes FROM segments ORDER BY copies, epoch DESC, number DESC LIMIT ?', names.size + 200)) {
      if (s.bytes > left || names.has(nameOf(s)) || holed(s)) continue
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
    // Everything is checked before anything is stored, and then it's all stored or none of it is. A half-restored list would stay shut.
    const checked = segments.map(s => ({ s, says: readSegment(s, this.host) }))
    if (checked.some(c => !c.says)) return { status: 400, error: 'not ours' }
    return this.ctx.storage.transactionSync(() => this.putBack(checked))
  }
  putBack(segments) {
    let restored = 0
    const lists = new Set(), touched = new Set()
    for (const { s, says } of segments) {
      const inside = s.entries.map(e => this.open(e)), keyFor = i => (inside[i] ? keyOf(inside[i]) : ''), idFor = i => inside[i]?.id ?? ''
      const paths = proofs(s.entries), texts = s.entries.map(e => JSON.stringify(bare(e)))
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
        touched.add(listOf(e))
        if (inside[i]?.kind === LIST) lists.add(listOf(e))
      })
      restored++
    }
    for (const id of lists) this.settle(id)
    for (const id of touched) if (this.list(id)?.voided) this.erase(id) // its closing may have come back earlier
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
