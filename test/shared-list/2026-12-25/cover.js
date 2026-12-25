// What strangers hold is covered: the same size as nearly everyone else's entry, with its type and exact time hidden inside.
// Two keys open a cover: one the host has, so it can rebuild itself, and one that comes from the list's own access code.
import { randomBytes, sha256, xchacha20poly1305 as cipher } from './vendor/sign.js'
import { isCover, isGone, listOf } from './record.js'

const STEP = 1536 // bytes. Long notes and links take two or more steps, so those still show as longer
const enc = new TextEncoder(), dec = new TextDecoder()
const toText = bytes => { let s = ''; for (const b of bytes) s += String.fromCharCode(b); return btoa(s) }
const toBytes = text => Uint8Array.from(atob(text), c => c.charCodeAt(0))
export const listCover = token => toText(sha256(enc.encode(`gift-list cover for a list:${token}`)))
export const hostCover = secret => toText(sha256(enc.encode(`gift-list cover for the host:${secret}`)))

// nonce (24) + the entry's own key locked for the host (48) and for the list (48) + the entry itself
export function cover(e, { list, host }) {
  const plain = enc.encode(JSON.stringify(e)), padded = new Uint8Array(Math.ceil(plain.length / STEP) * STEP).fill(32), l = listOf(e)
  padded.set(plain)
  const key = randomBytes(32), nonce = randomBytes(24), lock = (k, what) => cipher(k, nonce, enc.encode(l)).encrypt(what)
  return { l, b: toText(new Uint8Array([...nonce, ...lock(toBytes(host), key), ...lock(toBytes(list), key), ...lock(key, padded)])) }
}
// How long a covered entry is once stored, without the work of covering it.
export const coveredSize = text => 47 + 4 * Math.ceil((136 + STEP * Math.ceil(enc.encode(text).length / STEP)) / 3)
// The entry inside, or null if this key doesn't open it or its contents were erased. Whoever opens it still checks its signature.
export function uncover(e, { list, host }) {
  if (isGone(e)) return null
  if (!isCover(e)) return e
  try {
    const all = toBytes(e.b), open = (k, what) => cipher(k, all.slice(0, 24), enc.encode(e.l)).decrypt(what)
    const inside = JSON.parse(dec.decode(open(host ? open(toBytes(host), all.slice(24, 72)) : open(toBytes(list), all.slice(72, 120)), all.slice(120))))
    return listOf(inside) === e.l ? inside : null
  } catch { return null }
}
