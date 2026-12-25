// Who picked a gift first, with no host to decide? Several relays each sign the time they saw a choice, and a majority settles it.
// The list's owner names the witnesses in the list's signed title, so everyone counts the same ones and nobody can bring their own.
// This isn't full consensus. Relays don't talk to each other or agree on one history: everyone who has seen the same choices
// and receipts simply works out the same answer. A choice that turns up late can still change it.
import { NOTE as KIND, SEEN as RECEIPT } from '../../public/rules.js'
import { finalizeEvent, generateSecretKey, verifyEvent } from '../../public/vendor/sign.js'
export { RECEIPT }

// Asks each relay for a receipt. The relay sees only the choice's id, which says nothing about the gift or the list.
export async function witnessed(urls, choice, wait = 4000) {
  const note = finalizeEvent({ kind: KIND, created_at: Math.floor(Date.now() / 1000), tags: [['t', 'gift-list-witness'], ['e', choice]], content: '' }, generateSecretKey())
  const got = await Promise.all(urls.map(url => new Promise(done => {
    let ws
    try { ws = new WebSocket(url) } catch { return done(null) }
    const end = r => { clearTimeout(timer); done(r); ws.close() }, timer = setTimeout(() => end(null), wait)
    ws.onopen = () => ws.send(JSON.stringify(['EVENT', note]))
    ws.onerror = () => end(null)
    ws.onmessage = m => { try { const [what, , e] = JSON.parse(m.data); if (what === 'EVENT' && e.kind === RECEIPT) end(e) } catch { /* not a receipt */ } }
  })))
  return got.filter(Boolean)
}

// When a choice counts from: the moment by which most of the named witnesses had seen it. Null if most of them haven't.
// To make it earlier than any honest witness saw it, more than half would have to lie. Same to block it.
export function agreedTime(choice, receipts, witnesses) {
  const seen = new Map()
  for (const r of receipts) {
    if (r?.kind !== RECEIPT || !witnesses.includes(r.pubkey) || r.tags?.length !== 1 || r.tags[0][0] !== 'e' || r.tags[0][1] !== choice || !/^\d{13}$/.test(r.content)) continue
    try { if (!verifyEvent(structuredClone(r))) continue } // a copy, so an earlier “verified” mark on it doesn’t count
    catch { continue }
    seen.set(r.pubkey, Math.min(Number(r.content), seen.get(r.pubkey) ?? Infinity))
  }
  return [...seen.values()].sort((a, b) => a - b)[Math.floor(witnesses.length / 2)] ?? null
}

// Puts choices in order: the earliest agreed time first. A tie goes to the lower id, which nobody can argue with. Choices without a majority go last.
export const inOrder = (choices, witnesses) => choices
  .map(c => ({ ...c, at: agreedTime(c.id, c.receipts, witnesses) }))
  .sort((a, b) => (a.at ?? Infinity) - (b.at ?? Infinity) || (a.id < b.id ? -1 : 1))
