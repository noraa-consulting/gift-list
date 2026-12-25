// Lets devices pass each other a list with no host at all, through any relays that happen to work.
// A relay sees a one-way code for the list and scrambled notes. It can't tell which list they're about, even if it knows other lists' ids.
import { finalizeEvent, generateSecretKey, getPublicKey, verifyEvent } from './vendor/sign.js'
import { provenIn, readSeal, sha } from './record.js'
import { toBytes, toText } from './secret.js'

export const KIND = 27580 // short-lived: relays pass these on without keeping them
const CHUNK = 40_000, MAX_CHUNKS = 40
const now = () => Math.floor(Date.now() / 1000)
const topic = list => sha(`gift-list ask ${list}`)
const lockFor = async list => crypto.subtle.importKey('raw', await crypto.subtle.digest('SHA-256', new TextEncoder().encode(`gift-list answer ${list}`)), 'AES-GCM', false, ['encrypt', 'decrypt'])
async function lock(list, value) {
  const iv = crypto.getRandomValues(new Uint8Array(12)), body = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, await lockFor(list), new TextEncoder().encode(JSON.stringify(value))))
  let text = ''
  for (const part of [iv, body]) for (let i = 0; i < part.length; i += 3000) text += toText(part.subarray(i, i + 3000)) // 3000 divides by 3, so the parts join up
  return text
}
async function unlock(list, text) {
  const all = toBytes(text)
  return JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: all.subarray(0, 12) }, await lockFor(list), all.subarray(12))))
}

const isAsk = e => e.tags.some(t => t[0] === 't' && t[1] === 'gift-list-ask')
const tag = (e, name) => e.tags.find(t => t[0] === name)?.[1]

// Connects to every relay at once. One that refuses or goes quiet doesn't hold up the others. With `stay`, lost ones are tried again.
function relays(urls, { onNote, hello, stay = false }) {
  const open = new Set()
  let left = false, joined
  const any = new Promise(r => { joined = r })
  function join(url) {
    if (left) return
    let ws
    try { ws = new WebSocket(url) } catch { return }
    ws.onopen = () => { if (left) return ws.close(); open.add(ws); hello(ws); joined() }
    ws.onerror = () => {}
    ws.onclose = () => { open.delete(ws); if (stay && !left) setTimeout(join, 30_000 + Math.random() * 30_000, url) }
    ws.onmessage = m => { try { const [what, , e] = JSON.parse(m.data); if (what === 'EVENT' && e.kind === KIND && verifyEvent(e)) onNote(e) } catch { /* not for us */ } }
  }
  urls.forEach(join)
  return { any, open, say: (...what) => { for (const ws of open) if (ws.readyState === 1) ws.send(JSON.stringify(what)) }, leave() { left = true; for (const ws of open) ws.close() } }
}

// Answers questions about the lists this device holds something of.
//   lists() -> list ids
//   get(list) -> { mine, parts, ordered, loose }: `mine` means this device has opened the list, `parts` are sealed pieces with proofs,
//   `ordered` is a backup in the host's order, `loose` are changes the host never saw
export function offer(urls, { lists, get }) {
  const done = new Set(), topics = new Map(), thanked = new Set()
  let minute = 0, answered = 0
  async function answer(e) {
    if (done.has(e.id)) return
    done.add(e.id) // the same question arrives through several relays
    const about = tag(e, 'd')
    if (e.content === 'thanks') return thanked.add(e.pubkey)
    let list = topics.get(about)
    if (!list) { for (const id of lists()) if (!topics.has(topic(id))) topics.set(topic(id), id); list = topics.get(about) }
    if (!list) return
    if (Date.now() - minute > 60_000) { minute = Date.now(); answered = 0 }
    if (++answered > 20) return
    const { mine, ...found } = await get(list)
    // People who have opened the list answer at once. Strangers hold back, and only step in if nobody else could help.
    if (!mine) { await new Promise(r => setTimeout(r, 300 + Math.random() * 1700)); if (thanked.has(e.pubkey)) return }
    const text = await lock(list, found), of = Math.ceil(text.length / CHUNK), key = generateSecretKey()
    if (of > MAX_CHUNKS) return
    for (let i = 0; i < of; i++) net.say('EVENT', finalizeEvent({ kind: KIND, created_at: now(), tags: [['p', e.pubkey], ['part', String(i), String(of)]], content: text.slice(i * CHUNK, (i + 1) * CHUNK) }, key))
  }
  // Every holder hears every question, so a relay can't tell what a device holds from what it listens for.
  const net = relays(urls, { stay: true, onNote: e => { if (isAsk(e)) answer(e).catch(() => {}) }, hello: ws => ws.send(JSON.stringify(['REQ', 'asks', { kinds: [KIND], '#t': ['gift-list-ask'], since: now() - 30 }])) })
  return { leave: net.leave, get relays() { return net.open.size } }
}

// Asks whoever is there for one list. `good` says whether an answer really has it, so a useless one doesn't stop others from helping.
export async function ask(urls, list, { wait = 9000, quiet = 1500, good = () => true } = {}) {
  const key = generateSecretKey(), me = getPublicKey(key), from = new Map(), answers = []
  let finish, timer, thanks = false
  const over = new Promise(r => { finish = r }), last = setTimeout(finish, wait)
  const note = content => finalizeEvent({ kind: KIND, created_at: now(), tags: [['t', 'gift-list-ask'], ['d', topic(list)]], content }, key), question = note('')
  const net = relays(urls, {
    hello: ws => { ws.send(JSON.stringify(['REQ', 'answers', { kinds: [KIND], '#p': [me] }])); ws.send(JSON.stringify(['EVENT', question])) },
    async onNote(e) {
      const [, i, of] = e.tags.find(t => t[0] === 'part') ?? []
      if (tag(e, 'p') !== me || !(Number(of) >= 1 && Number(of) <= MAX_CHUNKS && Number(i) >= 0 && Number(i) < Number(of)) || from.size > 200) return
      if (!from.has(e.pubkey)) from.set(e.pubkey, new Map())
      const parts = from.get(e.pubkey)
      if (parts.has(Number(i))) return
      parts.set(Number(i), e.content)
      if (parts.size < Number(of)) return
      let found
      try { found = await unlock(list, Array.from({ length: Number(of) }, (_, n) => parts.get(n)).join('')) } catch { return }
      if (!await good(found)) return
      answers.push(found)
      if (!thanks) { thanks = true; net.say('EVENT', note('thanks')) }
      clearTimeout(timer); timer = setTimeout(finish, quiet) // give others a moment too: they may have newer changes
    },
  })
  await over
  clearTimeout(last); net.leave()
  return answers
}

// Puts several answers together: `ordered` is what the host had put in order, `loose` is what it never saw.
// Sealed entries go where their seal says. After those come the longest backup's, then what only other backups have.
// `open` uncovers what strangers hold.
export function together(answers, list, open = e => e) {
  const sealed = new Map(), rest = new Map(), loose = new Map(), ours = e => typeof e?.id === 'string' && e.tags?.[1]?.[1] === list
  const lists = v => (Array.isArray(v) ? v : [])
  for (const { parts } of answers) for (const p of lists(parts)) {
    const says = readSeal(p?.seal, p?.seal?.pubkey)
    if (says) for (const { e, i, path } of lists(p.entries)) try { const inside = open(e); if (ours(inside) && provenIn(says, e, i, path)) sealed.set(inside.id, { e: inside, at: `${says.epoch}/${String(says.number).padStart(9, '0')}/${String(i).padStart(3, '0')}` }) } catch { /* not a real entry */ }
  }
  for (const some of answers.map(a => lists(a.ordered).filter(ours)).sort((a, b) => b.length - a.length)) for (const e of some) if (!sealed.has(e.id) && !rest.has(e.id)) rest.set(e.id, e)
  for (const a of answers) for (const e of lists(a.loose)) if (ours(e) && !sealed.has(e.id) && !rest.has(e.id)) loose.set(e.id, e)
  return { ordered: [...[...sealed.values()].sort((a, b) => (a.at < b.at ? -1 : 1)).map(x => x.e), ...rest.values()], loose: [...loose.values()] }
}
