// Lets devices pass each other a list with no host at all, through any relays that happen to work.
// A relay sees a one-way code for the list and scrambled notes. It can't tell which list they're about, even if it knows other lists' ids.
import { finalizeEvent, generateSecretKey, getPublicKey, verifyEvent } from './vendor/sign.js'
import { inOrder, readParts, sha } from './record.js'
import { NOTE as KIND } from './rules.js'
import { lockText, unlockText } from './secret.js'

const CHUNK = 40_000, MAX_CHUNKS = 60
const now = () => Math.floor(Date.now() / 1000)
const topic = list => sha(`gift-list ask ${list}`)
const lockFor = async list => crypto.subtle.importKey('raw', await crypto.subtle.digest('SHA-256', new TextEncoder().encode(`gift-list answer ${list}`)), 'AES-GCM', false, ['encrypt', 'decrypt'])
const lock = async (list, value) => lockText(await lockFor(list), new TextEncoder().encode(JSON.stringify(value)))
const unlock = async (list, text) => JSON.parse(new TextDecoder().decode(await unlockText(await lockFor(list), text)))

const isAsk = e => e.tags.some(t => t[0] === 't' && t[1] === 'gift-list-ask')
const tag = (e, name) => e.tags.find(t => t[0] === name)?.[1]

// Connects to every relay at once. One that refuses or goes quiet doesn't hold up the others. With `stay`, lost ones are tried again.
function relays(urls, { onNote, hello, stay = false }) {
  const open = new Set(), had = new Set() // notes already checked: each one arrives through several relays
  let left = false
  function join(url) {
    if (left) return
    let ws
    try { ws = new WebSocket(url) } catch { return }
    ws.onopen = () => { if (left) return ws.close(); open.add(ws); hello(ws) }
    ws.onerror = () => {}
    ws.onclose = () => { open.delete(ws); if (stay && !left) setTimeout(join, 30_000 + Math.random() * 30_000, url) }
    ws.onmessage = m => { try { const [what, , e] = JSON.parse(m.data); if (what !== 'EVENT' || e.kind !== KIND || had.has(e.id) || !verifyEvent(e)) return; if (had.size > 5000) had.clear(); had.add(e.id); onNote(e) } catch { /* not for us */ } }
  }
  urls.forEach(join)
  return { say: (...what) => { for (const ws of open) if (ws.readyState === 1) ws.send(JSON.stringify(what)) }, leave() { left = true; for (const ws of open) ws.close() } }
}

// An answer is the pieces, locked with a key from the list's id, then a dot and the backup. A very large list doesn't fit in one answer.
// The backup goes first, because it has everything. Then as many pieces as there's room for, picked at random, so several devices cover more.
export async function pack(list, { parts = [], backup }) {
  const room = CHUNK * MAX_CHUNKS - 1000, own = backup && backup.length < room ? backup : '', some = []
  let left = (room - own.length) * 3 / 4 // locking makes text a third longer
  for (const { p } of parts.map(p => ({ p, at: Math.random() })).sort((a, b) => a.at - b.at)) { const size = JSON.stringify(p).length + 1; if (size < left) { left -= size; some.push(p) } }
  return some.length || own ? `${await lock(list, some)}.${own}` : ''
}
export async function unpack(list, text) { const [parts, backup] = text.split('.'); return { parts: await unlock(list, parts), backup } }

// Answers questions about the lists this device holds something of.
//   lists() -> list ids
//   get(list) -> { parts, backup }: `parts` are sealed pieces with proofs. `backup` is only there if this device has the list's link,
//   and is already locked for others who have it
export function offer(urls, { lists, get }) {
  const topics = new Map(), thanked = new Set()
  let minute = 0, answered = 0
  async function answer(e) {
    const about = tag(e, 'd')
    if (e.content === 'thanks') return thanked.add(e.pubkey)
    let list = topics.get(about)
    if (!list) { for (const id of lists()) if (!topics.has(topic(id))) topics.set(topic(id), id); list = topics.get(about) }
    if (!list) return
    if (Date.now() - minute > 60_000) { minute = Date.now(); answered = 0 }
    if (++answered > 20) return
    const found = await get(list)
    // People who have opened the list answer at once. Strangers hold back, and only step in if nobody else could help.
    if (!found.backup) { await new Promise(r => setTimeout(r, 300 + Math.random() * 1700)); if (thanked.has(e.pubkey)) return }
    const text = await pack(list, found), of = Math.ceil(text.length / CHUNK), key = generateSecretKey()
    for (let i = 0; i < of; i++) net.say('EVENT', finalizeEvent({ kind: KIND, created_at: now(), tags: [['p', e.pubkey], ['part', String(i), String(of)]], content: text.slice(i * CHUNK, (i + 1) * CHUNK) }, key))
  }
  // Every holder hears every question, so a relay can't tell what a device holds from what it listens for.
  const net = relays(urls, { stay: true, onNote: e => { if (isAsk(e)) answer(e).catch(() => {}) }, hello: ws => ws.send(JSON.stringify(['REQ', 'asks', { kinds: [KIND], '#t': ['gift-list-ask'], since: now() - 30 }])) })
  return { leave: net.leave }
}

// Asks whoever is there for one list. `read` checks an answer, and says whether it has the title. One that doesn't is kept,
// but doesn't stop others from helping.
export async function ask(urls, list, { wait = 9000, quiet = 1500, read = a => ({ ...a, title: true }) } = {}) {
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
      try { found = await read(await unpack(list, Array.from({ length: Number(of) }, (_, n) => parts.get(n)).join(''))) } catch { return }
      if (!found) return
      answers.push(found)
      if (!found.title) return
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
// `open` uncovers what strangers hold. `host` is whose seals count, so nobody can seal entries themselves to change who was first.
export function together(answers, list, { open = e => e, host } = {}) {
  const lists = v => (Array.isArray(v) ? v : []), ours = e => typeof e?.id === 'string' && e.tags?.[1]?.[1] === list
  const sealed = new Map(), rest = new Map(), loose = new Map()
  for (const { parts } of answers) for (const { e, at } of readParts(parts, list, host)) { const inside = open(e); if (ours(inside)) sealed.set(inside.id, { e: inside, at }) }
  for (const some of answers.map(a => lists(a.ordered).filter(ours)).sort((a, b) => b.length - a.length)) for (const e of some) if (!sealed.has(e.id) && !rest.has(e.id)) rest.set(e.id, e)
  for (const a of answers) for (const e of lists(a.loose)) if (ours(e) && !sealed.has(e.id) && !rest.has(e.id)) loose.set(e.id, e)
  return { ordered: [...inOrder([...sealed.values()]), ...rest.values()], loose: [...loose.values()] }
}
