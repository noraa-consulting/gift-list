// One shared record of every change to every list. The host puts changes in order, and closes them off in segments
// that it signs. Each segment names the one before it, so history can't be rewritten without someone noticing.
// Visitors hold segments. Anyone can check one without trusting whoever handed it over. All of it stays scrambled.
import { finalizeEvent, sha256, verifyEvent } from './vendor/sign.js'

const SEAL = 37580, RECEIPT = 37581
export const SEGMENT = 100, SEGMENT_BYTES = 200_000
const enc = new TextEncoder()
export const toHex = bytes => Array.from(bytes, b => b.toString(16).padStart(2, '0')).join('')
export const fromHex = hex => Uint8Array.from(hex.match(/../g), h => parseInt(h, 16))
export const sha = text => toHex(sha256(enc.encode(text)))
// An entry in a segment is an event (older ones), a covered event ({ l, b }, see cover.js),
// or only the fingerprint left after its list was closed ({ l, gone }).
export const listOf = e => e.l ?? e.tags[1][1]
export const isGone = e => typeof e?.l === 'string' && /^[0-9a-f]{64}$/.test(e.gone)
export const isCover = e => typeof e?.l === 'string' && typeof e.b === 'string'
// Only the parts that belong in each form, in the order they're stored.
export const bare = e => isGone(e) ? { l: e.l, gone: e.gone } : isCover(e) ? { l: e.l, b: e.b } : { id: e.id, pubkey: e.pubkey, created_at: e.created_at, kind: e.kind, tags: e.tags, content: e.content, sig: e.sig }

// A tree of fingerprints: proves one entry is in a segment, and where, without sending the whole segment.
export const leaf = e => isGone(e) ? e.gone : isCover(e) ? sha('cover:' + JSON.stringify([e.l, e.b])) : sha('leaf:' + JSON.stringify([e.id, e.sig]))
function layers(entries) {
  const all = [entries.map(leaf)]
  while (all.at(-1).length > 1) {
    const row = all.at(-1), next = []
    for (let i = 0; i < row.length; i += 2) next.push(sha(`node:${row[i]}${row[i + 1] ?? row[i]}`))
    all.push(next)
  }
  return all
}
export function proofs(entries) {
  const rows = layers(entries).slice(0, -1)
  return entries.map((_, i) => rows.map((row, up) => { const at = i >> up; return row[at ^ 1] ?? row[at] }))
}

// A chapter (epoch) is one unbroken run of segments. A host that lost its storage starts a new one,
// so it never has to guess what the lost part said. Names sort by when they began.
export const newEpoch = () => `${Date.now().toString(36).padStart(9, '0')}-${crypto.randomUUID().slice(0, 8)}`
export const validEpoch = v => typeof v === 'string' && /^[0-9a-z]{9}-[0-9a-f]{8}$/.test(v)
export const nameOf = s => `${s.epoch}/${s.number}`

// `start` is how many entries the chapter had before this segment, so a receipt's place in line can be checked against it.
export const sealUp = (entries, { epoch, number, before, start }, key) => finalizeEvent({
  kind: SEAL, created_at: Math.floor(Date.now() / 1000), tags: [],
  content: JSON.stringify({ epoch, number, before, start, size: entries.length, root: layers(entries).at(-1)[0] }),
}, key)

// Reads something the host signed. Each one's signature is only checked once.
function reader(kind, sound) {
  const checked = new Map()
  return (x, host) => {
    if (typeof x?.id !== 'string' || x.pubkey !== host || x.kind !== kind) return null
    const known = checked.get(x.id)
    if (known) return known.sig === x.sig && known.content === x.content ? known.says : null
    try {
      if (!verifyEvent(structuredClone(x))) return null
      const says = JSON.parse(x.content)
      if (!validEpoch(says.epoch) || !sound(says)) return null
      checked.set(x.id, { sig: x.sig, content: x.content, says })
      return says
    } catch { return null }
  }
}
const count = n => Number.isSafeInteger(n) && n >= 0
export const readSeal = reader(SEAL, s => count(s.number) && s.size >= 1 && s.size <= SEGMENT && (s.start === undefined || count(s.start)))
export function provenIn(says, e, i, path) {
  if (!Array.isArray(path) || !Number.isInteger(i) || i < 0 || i >= says.size || path.length !== Math.ceil(Math.log2(says.size))) return false
  let h = leaf(e)
  for (const other of path) { h = sha(i & 1 ? `node:${other}${h}` : `node:${h}${other}`); i >>= 1 }
  return h === says.root
}
// Where something is in the record, as text that sorts in the record's order. Never stored or sent.
export const placeOf = (says, i) => `${says.epoch}/${String(says.number).padStart(16, '0')}/${String(i).padStart(3, '0')}`
// Entries of one list that another device says were sealed, each with its place. Anything unproven is left out.
// `host` is whose seals count. Without it any seal will do, so only leave it out if this device can't know better.
export function readParts(parts, list, host) {
  const out = []
  for (const p of Array.isArray(parts) ? parts : []) {
    const says = readSeal(p?.seal, host ?? p?.seal?.pubkey)
    if (says && Array.isArray(p.entries)) for (const x of p.entries) try { if (listOf(x.e) === list && provenIn(says, x.e, x.i, x.path)) out.push({ e: x.e, at: placeOf(says, x.i) }) } catch { /* not a real entry */ }
  }
  return out
}
export const inOrder = found => found.sort((a, b) => (a.at < b.at ? -1 : a.at > b.at ? 1 : 0)).map(x => x.e)

export function readSegment(s, host) {
  const says = readSeal(s?.seal, host)
  if (!says || !Array.isArray(s.entries) || s.entries.length !== says.size) return null
  try { return layers(s.entries).at(-1)[0] === says.root && s.entries.every(e => verifiedId(e)) ? says : null } catch { return null }
}
// The seal covers each entry's id and signature. The id in turn has to match what the entry says.
const verifiedId = e => isGone(e) || isCover(e) || sha(JSON.stringify([0, e.pubkey, e.created_at, e.kind, e.tags, e.content])) === e.id

// The host signs a receipt for every save: which entry, and its place in line. If it later leaves the entry out or moves it,
// the receipt and the seal, both signed by the host, prove it.
export const receiptFor = (entry, { epoch, place }, key) => finalizeEvent({ kind: RECEIPT, created_at: Math.floor(Date.now() / 1000), tags: [], content: JSON.stringify({ epoch, place, entry }) }, key)
export const readReceipt = reader(RECEIPT, r => count(r.place) && typeof r.entry === 'string')

// Two different seals for the same place prove that the host told two people different things.
export function caughtLying(a, b, host) {
  const x = readSeal(a, host), y = readSeal(b, host)
  return !!x && !!y && nameOf(x) === nameOf(y) && (x.root !== y.root || x.before !== y.before)
}
