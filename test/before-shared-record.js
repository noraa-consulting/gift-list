// The host as it was before the shared record. Only used to test that lists made with it are carried over.
import { DurableObject } from 'cloudflare:workers'
import { verifyEvent } from 'nostr-tools/pure'
import { LIST, MAX_BATCH, MAX_EVENTS, isDelete, isNewer, keyOf, listIdFor, wellFormed } from '../public/rules.js'

const reply = (status, body) => Response.json(body, { status, headers: { 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' } })
const sha256 = async text => [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text)))].map(b => b.toString(16).padStart(2, '0')).join('')

export default {
  async fetch(request, env) {
    const [, id] = new URL(request.url).pathname.match(/^\/api\/lists\/([0-9a-f]{32})$/) ?? []
    if (!id) return reply(404, { error: 'not found' })
    const token = request.headers.get('Authorization')?.match(/^Bearer ([\w-]{43})$/)?.[1]
    if (!token) return reply(403, { error: 'no access' })
    const list = env.LISTS.get(env.LISTS.idFromName(id))

    if (request.method === 'GET') {
      const { status, ...body } = await list.read(token)
      return reply(status, body)
    }
    if (request.method === 'POST') {
      const { success } = await env.WRITES.limit({ key: request.headers.get('CF-Connecting-IP') ?? 'local' })
      if (!success) return reply(429, { error: 'slow down' })
      if (Number(request.headers.get('Content-Length') ?? Infinity) > 500_000) return reply(413, { error: 'too big' })
      let events
      try { events = (await request.json()).events } catch { return reply(400, { error: 'bad request' }) }
      if (!Array.isArray(events) || !events.length || events.length > MAX_BATCH) return reply(400, { error: 'bad request' })
      const { status, ...body } = await list.save(id, token, events)
      return reply(status, body)
    }
    return reply(405, { error: 'not allowed' })
  },
}

// One of these per list. It handles one save at a time, so two people can't both be first.
// It only ever sees scrambled content, public keys and signatures.
export class GiftList extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env)
    this.sql = ctx.storage.sql
    // Nothing is written until a real list is created, so guessing ids costs no storage.
    this.ready = this.sql.exec(`SELECT 1 FROM sqlite_master WHERE name = 'events'`).toArray().length > 0
    // An early version stored pictures. This clears them out, and can go once no list from then is left.
    if (this.ready) this.sql.exec(`DELETE FROM events WHERE key LIKE '37575:%'`)
  }

  meta(key) { return this.ready ? this.sql.exec('SELECT value FROM meta WHERE key = ?', key).toArray()[0]?.value : undefined }

  async read(token) {
    if (!this.ready) return { status: 404 }
    if (this.meta('token') !== await sha256(token)) return { status: 403 }
    const deleted = this.meta('deleted')
    if (deleted) return { status: 410, deleted: JSON.parse(deleted) } // signed by the owner, so browsers can check it
    return { status: 200, events: this.sql.exec('SELECT event FROM events ORDER BY seq').toArray().map(r => JSON.parse(r.event)) }
  }

  async save(listId, token, incoming) {
    const events = []
    for (const e of incoming) {
      const ownerId = typeof e?.pubkey === 'string' ? await listIdFor(e.pubkey) : null
      const clean = e && { id: e.id, pubkey: e.pubkey, created_at: e.created_at, kind: e.kind, tags: e.tags, content: e.content, sig: e.sig }
      if (!wellFormed(clean, listId, ownerId) || !verifyEvent(clean)) return { status: 400, error: 'invalid event' }
      events.push(clean)
    }
    const tokenHash = await sha256(token)

    // No awaits from here on, so nothing else can run in between.
    if (this.ready) {
      if (this.meta('token') !== tokenHash) return { status: 403 }
      if (this.meta('deleted')) return { status: 410, deleted: JSON.parse(this.meta('deleted')) }
    } else {
      // Creating a list, or restoring one from a backup, needs its owner-signed title.
      if (events[0].kind !== LIST) return { status: 404 }
      this.sql.exec('CREATE TABLE events (key TEXT PRIMARY KEY, seq INTEGER NOT NULL, event TEXT NOT NULL)')
      this.sql.exec('CREATE TABLE meta (key TEXT PRIMARY KEY, value TEXT NOT NULL)')
      this.sql.exec(`INSERT INTO meta VALUES ('token', ?)`, tokenHash)
      this.ready = true
    }

    const gone = events.find(isDelete)
    if (gone) {
      this.sql.exec('DELETE FROM events')
      this.sql.exec(`INSERT INTO meta VALUES ('deleted', ?)`, JSON.stringify(gone))
      return { status: 200, saved: 1 }
    }

    let { n, seq } = this.sql.exec('SELECT COUNT(*) AS n, COALESCE(MAX(seq), 0) AS seq FROM events').one()
    let saved = 0
    for (const e of events) {
      const old = this.sql.exec('SELECT event FROM events WHERE key = ?', keyOf(e)).toArray()[0]
      if (old && !isNewer(e, JSON.parse(old.event))) continue
      if (!old && ++n > MAX_EVENTS) return { status: 409, error: 'list is full' }
      this.sql.exec('INSERT OR REPLACE INTO events VALUES (?, ?, ?)', keyOf(e), ++seq, JSON.stringify(e))
      saved++
    }
    return { status: 200, saved }
  }
}
