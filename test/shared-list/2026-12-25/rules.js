// Shared by the browser and the server, so both agree on what a valid event is.
import { sha } from './record.js'

export const LIST = 37572, ITEM = 37573, CLAIM = 37574
export const MAX_EVENTS = 1500, MAX_BATCH = 50, MAX_CHANGES = 6000
const MAX_CONTENT = 6000
// Notes between devices when there's no host. Relays pass this kind on without keeping it. SEEN is a relay's signed “I saw this”.
export const NOTE = 27580, SEEN = 27581

// A list's id is a fingerprint of its owner's public key, so nobody can pass off their own key.
export const listIdFor = async owner => sha(`gift-list:${owner}`).slice(0, 32)

export const keyOf = e => `${e.kind}:${e.pubkey}:${e.tags[0][1]}`
export const isDelete = e => e.kind === LIST && e.tags[2]?.[0] === 'delete'
// A list's title also carries a fingerprint of its access code, signed by the owner, so a rebuilt host knows who to let in.
export const accessOf = e => e.kind === LIST && e.tags[2]?.[0] === 't' && /^[0-9a-f]{64}$/.test(e.tags[2][1]) ? e.tags[2][1] : null
export const isNewer = (a, b) => a.created_at > b.created_at || (a.created_at === b.created_at && a.id < b.id)
// The newest version of each entry, in the order they were recorded. A changed one moves to the end. This decides who was first,
// so the browser and the server share it. `of` finds the entry in each thing.
export function newestOf(all, of = x => x) {
  const newest = new Map()
  for (const x of all) { const key = keyOf(of(x)), old = newest.get(key); if (!old || isNewer(of(x), of(old))) { newest.delete(key); newest.set(key, x) } }
  return [...newest.values()]
}

// Shape only. The caller also checks the signature.
export function wellFormed(e, listId, ownerId) {
  return !!e && [LIST, ITEM, CLAIM].includes(e.kind) &&
    [e.id, e.pubkey, e.sig, e.content].every(x => typeof x === 'string') &&
    e.content.length <= MAX_CONTENT && Number.isSafeInteger(e.created_at) && e.created_at > 0 &&
    Array.isArray(e.tags) && (e.tags.length === 2 || (e.tags.length === 3 && (isDelete(e) || !!accessOf(e)))) &&
    e.tags.every(t => Array.isArray(t) && t.length === 2 && t.every(x => typeof x === 'string')) &&
    e.tags[0][0] === 'd' && /^[\w-]{1,64}$/.test(e.tags[0][1]) &&
    e.tags[1][0] === 'a' && e.tags[1][1] === listId &&
    (e.kind === CLAIM ? ownerId !== listId : ownerId === listId) &&
    (e.kind !== LIST || e.tags[0][1] === 'list')
}
