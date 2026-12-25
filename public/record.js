// One shared record of every change to every list. The host puts changes in order, and closes them off in segments
// that it signs. Each segment names the one before it, so history can't be rewritten without someone noticing.
// Visitors hold segments. Anyone can check one without trusting whoever handed it over. All of it stays scrambled.
import { finalizeEvent, sha256, verifyEvent } from './vendor/sign.js'

export const SEAL = 37580, RECEIPT = 37581, SEGMENT = 100, SEGMENT_BYTES = 200_000
const enc = new TextEncoder()
export const sha = text => Array.from(sha256(enc.encode(text)), b => b.toString(16).padStart(2, '0')).join('')
// An entry in a segment is an event (older ones), a covered event ({ l, b }, see cover.js),
// or only the fingerprint left after its list was closed ({ l, gone }).
export const listOf = e => e.l ?? e.tags[1][1]
export const isGone = e => typeof e?.l === 'string' && /^[0-9a-f]{64}$/.test(e.gone)

// A tree of fingerprints: proves one entry is in a segment, and where, without sending the whole segment.
export const leaf = e => isGone(e) ? e.gone : e.b ? sha('cover:' + JSON.stringify([e.l, e.b])) : sha('leaf:' + JSON.stringify([e.id, e.sig]))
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

const checked = new Map() // seal id -> what it says, so each signature is only checked once
export function readSeal(seal, host) {
  if (typeof seal?.id !== 'string' || seal.pubkey !== host || seal.kind !== SEAL) return null
  const known = checked.get(seal.id)
  if (known) return known.sig === seal.sig && known.content === seal.content ? known.says : null
  try {
    if (!verifyEvent(structuredClone(seal))) return null
    const says = JSON.parse(seal.content)
    if (!validEpoch(says.epoch) || !Number.isSafeInteger(says.number) || says.number < 0 || !(says.size >= 1 && says.size <= SEGMENT) || !(says.start === undefined || Number.isSafeInteger(says.start))) return null
    checked.set(seal.id, { sig: seal.sig, content: seal.content, says })
    return says
  } catch { return null }
}
export function provenIn(says, e, i, path) {
  if (!Array.isArray(path) || !Number.isInteger(i) || i < 0 || i >= says.size || path.length !== Math.ceil(Math.log2(says.size))) return false
  let h = leaf(e)
  for (const other of path) { h = sha(i & 1 ? `node:${other}${h}` : `node:${h}${other}`); i >>= 1 }
  return h === says.root
}
export function readSegment(s, host) {
  const says = readSeal(s?.seal, host)
  if (!says || !Array.isArray(s.entries) || s.entries.length !== says.size) return null
  try { return layers(s.entries).at(-1)[0] === says.root && s.entries.every(e => verifiedId(e)) ? says : null } catch { return null }
}
// The seal covers each entry's id and signature. The id in turn has to match what the entry says.
const verifiedId = e => isGone(e) || (typeof e.l === 'string' && typeof e.b === 'string') || sha(JSON.stringify([0, e.pubkey, e.created_at, e.kind, e.tags, e.content])) === e.id

// The host signs a receipt for every save: which entry, and its place in line. If it later leaves the entry out or moves it,
// the receipt and the seal, both signed by the host, prove it.
export const receiptFor = (entry, { epoch, place }, key) => finalizeEvent({ kind: RECEIPT, created_at: Math.floor(Date.now() / 1000), tags: [], content: JSON.stringify({ epoch, place, entry }) }, key)
export function readReceipt(r, host) {
  if (r?.kind !== RECEIPT || r.pubkey !== host) return null
  try {
    if (!verifyEvent(structuredClone(r))) return null
    const says = JSON.parse(r.content)
    return validEpoch(says.epoch) && Number.isSafeInteger(says.place) && typeof says.entry === 'string' ? says : null
  } catch { return null }
}

// Two different seals for the same place prove that the host told two people different things.
export function caughtLying(a, b, host) {
  const x = readSeal(a, host), y = readSeal(b, host)
  return !!x && !!y && nameOf(x) === nameOf(y) && (x.root !== y.root || x.before !== y.before)
}
