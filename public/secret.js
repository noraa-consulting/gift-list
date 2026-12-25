// Everything secret comes from the link. The part after # is never sent to any server.
//   #edit-…  the owner's signing key. Everything else can be worked out from it.
//   #list-…  the owner's public key + a reading secret. Can read and claim, can't edit.
import { getPublicKey } from './vendor/sign.js'
import { listCover, uncover } from './cover.js'
import { listIdFor } from './rules.js'

const enc = new TextEncoder(), dec = new TextDecoder()
export const toText = bytes => btoa(Array.from(bytes, b => String.fromCharCode(b)).join('')).replaceAll('+', '-').replaceAll('/', '_').replaceAll('=', '')
export const toBytes = text => Uint8Array.from(atob(text.replaceAll('-', '+').replaceAll('_', '/')), c => c.charCodeAt(0))
const toHex = bytes => [...bytes].map(b => b.toString(16).padStart(2, '0')).join('')
const fromHex = hex => Uint8Array.from(hex.match(/../g), h => parseInt(h, 16))

async function derive(secret, purpose, length) {
  const key = await crypto.subtle.importKey('raw', secret, 'HKDF', false, ['deriveBits'])
  return new Uint8Array(await crypto.subtle.deriveBits(
    { name: 'HKDF', hash: 'SHA-256', salt: enc.encode('gift-list'), info: enc.encode(purpose) }, key, length * 8))
}

export async function readLink(hash) {
  const m = hash.match(/^#?(edit|list)-([\w-]+)$/)
  if (!m) throw new Error('Not a gift list link')
  const bytes = toBytes(m[2])
  if (bytes.length !== (m[1] === 'edit' ? 32 : 48)) throw new Error('Incomplete link')
  const ownerKey = m[1] === 'edit' ? bytes : null
  const owner = ownerKey ? getPublicKey(ownerKey) : toHex(bytes.slice(0, 32))
  const reading = ownerKey ? await derive(ownerKey, 'reading', 16) : bytes.slice(32)
  return { ownerKey, owner, reading, listId: await listIdFor(owner) }
}

export const editLink = ownerKey => `#edit-${toText(ownerKey)}`
export const listLink = ({ owner, reading }) => `#list-${toText(new Uint8Array([...fromHex(owner), ...reading]))}`

export async function openBox({ reading, listId }) {
  const key = await crypto.subtle.importKey('raw', await derive(reading, 'content', 32), 'AES-GCM', false, ['encrypt', 'decrypt'])
  const labels = await crypto.subtle.importKey('raw', await derive(reading, 'labels', 32), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign'])
  // Ties each message to its place, so the server can't pass one entry off as another.
  const place = e => enc.encode([listId, e.kind, e.pubkey, e.d].join(':'))
  const token = toText(await derive(reading, 'access', 32)), list = listCover(token)
  return {
    uncover: e => uncover(e, { list }), // opens what strangers hold for us
    token, // proves you have the link without revealing it

    async lock(value, e) {
      const plain = enc.encode(JSON.stringify(value))
      const padded = new Uint8Array(Math.ceil(plain.length / 256) * 256).fill(32) // hides exact lengths
      padded.set(plain)
      const iv = crypto.getRandomValues(new Uint8Array(12))
      const locked = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv, additionalData: place(e) }, key, padded))
      return toText(new Uint8Array([...iv, ...locked]))
    },

    async unlock(text, e) {
      const bytes = toBytes(text)
      const plain = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: bytes.slice(0, 12), additionalData: place(e) }, key, bytes.slice(12))
      return JSON.parse(dec.decode(plain))
    },

    // The server sees that someone picked something, but not which gift it was.
    hideId: async id => toHex(new Uint8Array(await crypto.subtle.sign('HMAC', labels, enc.encode(id))).slice(0, 16)),
  }
}
