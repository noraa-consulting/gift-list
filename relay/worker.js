// A meeting place that anyone can host. It passes short-lived notes between devices and stores none of them.
// It speaks the standard Nostr relay language (NIP-01, NIP-11), so it can be swapped with any public relay that passes this kind of note.
// With a RELAY_KEY (64 random hex characters, kept secret) it also signs receipts: “I saw this choice at this time”.
// Several relays' receipts together can settle who picked a gift first when there's no host. That part is still a trial: see experiments/no-host/witness.js.
// It only carries the gift list's kind of note, so it can't be used as a free relay for everything else.
import { DurableObject } from 'cloudflare:workers'
import { fromHex } from '../public/record.js'
import { NOTE as KIND, SEEN as RECEIPT } from '../public/rules.js'
import { finalizeEvent, verifyEvent } from '../public/vendor/sign.js'

const MAX_NOTE = 100_000, MAX_SUBS = 4, MAX_FILTERS = 4, MAX_ASKED = 2000, PER_MINUTE = 120, MAX_OPEN = 5000, FRESH = 120
const about = {
  name: 'Gift list relay', description: 'Passes short-lived notes between gift list visitors. Stores nothing.',
  supported_nips: [1, 11], software: 'https://github.com/noraa-consulting/gift-list',
  limitation: { max_message_length: MAX_NOTE, max_subscriptions: MAX_SUBS, max_filters: MAX_FILTERS, auth_required: false, payment_required: false },
  retention: [{ time: 0 }],
}

export default {
  async fetch(request, env) {
    if (request.headers.get('Upgrade') === 'websocket') {
      const who = request.headers.get('CF-Connecting-IP') ?? 'local'
      if (!(await env.JOINS.limit({ key: who })).success) return new Response(null, { status: 429 })
      return env.MEET.get(env.MEET.idFromName('meet')).fetch(request)
    }
    return Response.json(about, { headers: { 'Content-Type': 'application/nostr+json', 'Access-Control-Allow-Origin': '*' } })
  },
}

const strings = v => Array.isArray(v) && v.length <= 50 && v.every(x => typeof x === 'string' && x.length <= 128)
// Only what's needed to say who a note is for. Anything else is refused, so nobody quietly gets the wrong notes.
const sound = f => !!f && typeof f === 'object' && Object.entries(f).every(([k, v]) =>
  k === 'kinds' ? Array.isArray(v) && v.length <= 10 && v.every(Number.isInteger) : k === 'authors' || k === 'ids' || /^#[a-zA-Z]$/.test(k) ? strings(v) : ['since', 'until', 'limit'].includes(k) && Number.isInteger(v))
const matches = (f, e) => Object.entries(f).every(([k, v]) =>
  k === 'kinds' ? v.includes(e.kind) : k === 'authors' ? v.includes(e.pubkey) : k === 'ids' ? v.includes(e.id) : k === 'since' ? e.created_at >= v : k === 'until' ? e.created_at <= v
    : k === 'limit' ? true : e.tags.some(t => t[0] === k[1] && v.includes(t[1])))

export class Meet extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env)
    this.key = /^[0-9a-f]{64}$/.test(env.RELAY_KEY ?? '') ? fromHex(env.RELAY_KEY) : null
  }
  async fetch() {
    if (this.ctx.getWebSockets().length >= MAX_OPEN) return new Response(null, { status: 503 })
    const [client, server] = Object.values(new WebSocketPair())
    this.ctx.acceptWebSocket(server)
    server.serializeAttachment({ subs: {}, since: Date.now(), notes: 0 })
    return new Response(null, { status: 101, webSocket: client })
  }
  webSocketMessage(ws, text) {
    const me = ws.deserializeAttachment(), say = (...what) => ws.send(JSON.stringify(what)), keep = () => ws.serializeAttachment(me)
    if (Date.now() - me.since > 60_000) { me.since = Date.now(); me.notes = 0 }
    me.notes++; keep()
    if (typeof text !== 'string' || text.length > MAX_NOTE) return say('NOTICE', 'error: that note is too big')
    if (me.notes > PER_MINUTE) return say('NOTICE', 'rate-limited: slow down')
    let kind, rest
    try { [kind, ...rest] = JSON.parse(text) } catch { return say('NOTICE', 'error: that isn’t JSON') }

    if (kind === 'REQ') {
      const [id, ...filters] = rest
      if (typeof id !== 'string' || !id || id.length > 64) return say('NOTICE', 'error: bad subscription id')
      const others = Object.keys(me.subs).filter(k => k !== id)
      if (!filters.length || filters.length > MAX_FILTERS || !filters.every(sound) || others.length >= MAX_SUBS || JSON.stringify(filters).length + JSON.stringify(me.subs).length > MAX_ASKED) return say('CLOSED', id, 'error: too much, or not supported here')
      me.subs[id] = filters; keep()
      return say('EOSE', id) // nothing is stored, so there's never anything old to send
    }
    if (kind === 'CLOSE') { delete me.subs[rest[0]]; return keep() }
    if (kind === 'EVENT') {
      const e = rest[0]
      let good = false
      try { good = Array.isArray(e.tags) && e.tags.every(t => Array.isArray(t) && t.every(x => typeof x === 'string')) && verifyEvent(e) } catch { /* not an event */ }
      if (!good) return say('OK', String(e?.id ?? ''), false, 'invalid: the signature doesn’t match')
      if (e.kind !== KIND) return say('OK', e.id, false, 'blocked: only gift list notes are passed on here')
      if (Math.abs(Date.now() / 1000 - e.created_at) > FRESH) return say('OK', e.id, false, 'invalid: too old, or from the future')
      for (const other of this.ctx.getWebSockets()) {
        const { subs } = other.deserializeAttachment()
        for (const [id, filters] of Object.entries(subs)) if (filters.some(f => matches(f, e))) try { other.send(JSON.stringify(['EVENT', id, e])) } catch { /* they left */ }
      }
      // Someone wants a witness. The receipt goes only to them, and nothing is kept.
      const choice = e.tags.find(t => t[0] === 'e')?.[1]
      if (this.key && /^[0-9a-f]{64}$/.test(choice) && e.tags.some(t => t[0] === 't' && t[1] === 'gift-list-witness')) {
        const at = Date.now()
        ws.send(JSON.stringify(['EVENT', 'receipt', finalizeEvent({ kind: RECEIPT, created_at: Math.floor(at / 1000), tags: [['e', choice]], content: String(at) }, this.key)]))
      }
      return say('OK', e.id, true, '')
    }
    say('NOTICE', 'error: not supported here')
  }
  webSocketClose(ws, code) { try { ws.close(code === 1005 || code === 1006 ? 1000 : code) } catch { /* already closed */ } }
}
