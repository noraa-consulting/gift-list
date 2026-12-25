// This device's share of the hosting. It keeps some sealed segments of the shared record, hands them back if the host
// loses them, and passes them to other visitors who ask. They're other people's lists, scrambled: it can't read them.
import { isNewer, keyOf } from './rules.js'
import { caughtLying, inOrder, listOf, nameOf, placeOf, proofs, provenIn, readParts, readReceipt, readSeal, readSegment } from './record.js'

const HOLD = 5_000_000, PER_VISIT = 1_000_000
const WAIT = 2500

// Keeps things in the browser's database. `null` when there isn't one, as in some private windows.
export async function openShelf(name = 'gift-pieces') {
  try {
    const db = await new Promise((yes, no) => {
      const r = indexedDB.open(name, 1)
      r.onupgradeneeded = () => { r.result.createObjectStore('pieces'); r.result.createObjectStore('seals'); r.result.createObjectStore('about') }
      r.onsuccess = () => yes(r.result); r.onerror = r.onblocked = no
    })
    const run = (store, mode, work) => new Promise((yes, no) => { const t = db.transaction(store, mode), r = work(t.objectStore(store)); t.oncomplete = () => yes(r?.result); t.onerror = t.onabort = () => no(t.error) })
    return {
      get: (store, key) => run(store, 'readonly', s => s.get(key)),
      put: (store, key, value) => run(store, 'readwrite', s => s.put(value, key)),
      drop: (store, key) => run(store, 'readwrite', s => s.delete(key)),
      keys: store => run(store, 'readonly', s => s.getAllKeys()),
      clear: store => run(store, 'readwrite', s => s.clear()),
    }
  } catch { return null }
}
export function memoryShelf() {
  const all = { pieces: new Map(), seals: new Map(), about: new Map() }
  return { get: async (s, k) => all[s].get(k), put: async (s, k, v) => { all[s].set(k, structuredClone(v)) }, drop: async (s, k) => { all[s].delete(k) }, keys: async s => [...all[s].keys()], clear: async s => { all[s].clear() } }
}

// `expect` is the host's key, for judging other people's seals before this device has met the host itself.
export function hosting({ server = '', expect, shelf, hold = HOLD, onLie = () => {} }) {
  const index = new Map(), sizes = new Map() // list id -> names of the pieces that mention it; name -> bytes
  const waiting = new Map() // list id -> what to do with answers
  let host = null, socket = null, closed = false, tries = 0, lied = false
  const known = (async () => { host = await shelf.get('about', 'host') ?? null })()
  const ready = (async () => { // reading every piece can take a while, so opening a list only waits for `known`
    await known
    for (const name of await shelf.keys('pieces')) note(name, await shelf.get('pieces', name))
  })()

  function note(name, s) {
    sizes.set(name, JSON.stringify(s.entries).length)
    for (const e of s.entries) { const id = listOf(e); if (!index.has(id)) index.set(id, new Set()); index.get(id).add(name) }
  }
  async function forget(name) {
    await shelf.drop('pieces', name); sizes.delete(name)
    for (const [id, names] of index) if (names.delete(name) && !names.size) index.delete(id)
  }
  const used = () => [...sizes.values()].reduce((a, b) => a + b, 0)
  function lie() { if (!lied) { lied = true; onLie() } }

  // The first host key this device sees is the one it holds the host to.
  async function meet(key) {
    if (host && host !== key) { lie(); return false }
    if (!host) { host = key; await shelf.put('about', 'host', key) }
    return true
  }
  // Remembers a seal, and notices if the host once said something different about the same place.
  async function witness(seal) {
    const says = host && readSeal(seal, host)
    if (!says) return false
    const before = await shelf.get('seals', nameOf(says))
    if (!before) await shelf.put('seals', nameOf(says), seal)
    else if (before.id !== seal.id && caughtLying(before, seal, host)) { lie(); return false }
    return true
  }

  async function call(method, body) {
    const res = await fetch(`${server}/api/pieces`, { method, signal: AbortSignal.timeout(20_000), headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })
    if (!res.ok) throw new Error(`pieces ${res.status}`)
    return res.json()
  }

  // Once per visit: hand back what the host lost, and take on a few more pieces.
  async function visit(take = true) {
    await ready
    let restored = 0
    for (let round = 0; ; round++) {
      const have = new Map()
      for (const name of sizes.keys()) { const [epoch, n] = name.split('/'); if (!have.has(epoch)) have.set(epoch, []); have.get(epoch).push(Number(n)) }
      const res = await call('POST', { have: [...have], room: take && !round ? Math.min(PER_VISIT, hold) : 0 })
      if (!await meet(res.host)) return { restored }
      if (res.head && await witness(res.head)) say({ t: 'head', seal: res.head })
      let batch = [], bytes = 0
      const wanted = res.want.filter(name => sizes.has(name))
      const send = async () => { if (batch.length) restored += (await call('PUT', { segments: batch })).restored; batch = []; bytes = 0 }
      for (const name of wanted) {
        const size = sizes.get(name)
        if (batch.length >= 100 || (batch.length && bytes + size > 700_000)) await send()
        batch.push(await shelf.get('pieces', name)); bytes += size
      }
      await send()
      const fresh = new Set()
      for (const s of res.give) {
        const says = readSegment(s, host)
        if (!says || !await witness(s.seal)) continue
        await shelf.put('pieces', nameOf(says), s); note(nameOf(says), s); fresh.add(nameOf(says))
      }
      // When full, new pieces push out older ones at random, so the newest changes always find a home.
      const old = [...sizes.keys()].filter(n => !fresh.has(n))
      while (used() > hold && old.length) await forget(old.splice(Math.floor(Math.random() * old.length), 1)[0])
      if (res.want.length < 500 || round > 20) return { restored }
    }
  }

  // What this device's pieces say about one list, with proof of where each entry was.
  async function partsOf(list) {
    await ready
    const parts = []
    for (const name of index.get(list) ?? []) {
      const s = await shelf.get('pieces', name)
      if (!s) continue
      const paths = proofs(s.entries), entries = s.entries.flatMap((e, i) => (listOf(e) === list ? [{ e, i, path: paths[i] }] : []))
      parts.push({ seal: s.seal, entries })
    }
    return parts
  }

  const say = what => { if (socket?.readyState === 1) socket.send(JSON.stringify(what)) }
  // Stays reachable while the page is open, so other visitors can ask for pieces.
  function join() {
    if (closed || socket) return
    const at = new URL(`${server}/api/room`, globalThis.location?.href); at.protocol = at.protocol.replace('http', 'ws')
    const ws = socket = new WebSocket(at)
    ws.onopen = () => { tries = 0 }
    ws.onmessage = m => heard(m.data).catch(() => {})
    ws.onerror = () => {}
    ws.onclose = () => { if (socket === ws) socket = null; if (!closed) setTimeout(join, Math.min(300_000, 5000 * 2 ** tries++)) }
  }
  async function heard(text) {
    const n = JSON.parse(text)
    await ready
    if (n.t === 'ask' && index.has(n.list)) {
      let parts = [], bytes = 0
      const send = () => { if (parts.length) say({ t: 'answer', to: n.from, list: n.list, parts }); parts = []; bytes = 0 } // the room refuses very long notes
      for (const p of await partsOf(n.list)) { const size = JSON.stringify(p).length; if (bytes + size > 280_000) send(); parts.push(p); bytes += size }
      send()
    }
    else if (n.t === 'answer') waiting.get(n.list)?.(n.parts)
    else if (n.t === 'head' && host) {
      const says = readSeal(n.seal, host), mine = says && await shelf.get('seals', nameOf(says))
      if (mine && caughtLying(mine, n.seal, host)) { say({ t: 'seal', to: n.from, seal: mine }); lie() }
    } else if (n.t === 'seal' && host) await witness(n.seal)
  }

  // Asks the visitors who are here now for one list. Each entry comes with proof of where it was in the record.
  async function ask(list) {
    await ready
    for (let i = 0; i < 15 && socket && socket.readyState === 0; i++) await new Promise(r => setTimeout(r, 100))
    if (socket?.readyState !== 1) return []
    const found = new Map()
    await new Promise(done => {
      let timer = setTimeout(done, WAIT), quick = false
      waiting.set(list, parts => {
        for (const x of readParts(parts, list, host ?? expect)) found.set(x.at, x)
        if (found.size && !quick) { quick = true; clearTimeout(timer); timer = setTimeout(done, 600) } // give others a moment too
      })
      say({ t: 'ask', list })
    })
    waiting.delete(list)
    return inOrder([...found.values()])
  }

  // Checks the host's answer about a list: every sealed entry must be where the host says, and in order.
  // With `receipts`, every save the host signed for must still be there, in the place it promised.
  async function check({ host: key, epoch, events: plain, raw: events = plain, inside = plain, places, seals }, receipts = []) {
    await known
    if (!Array.isArray(places) || places.length !== events.length || !seals || !await meet(key)) return false
    let last = '', open = false
    for (const [n, e] of events.entries()) {
      const p = places[n]
      if (!p) { open = true; continue } // too new to be sealed
      const says = readSeal(seals[p.in], host)
      if (open || !says || nameOf(says) !== p.in || !provenIn(says, e, p.i, p.path)) { lie(); return false }
      const at = placeOf(says, p.i)
      if (at <= last) { lie(); return false }
      last = at
    }
    for (const seal of Object.values(seals)) if (!await witness(seal)) return false
    if (inside.includes(null)) { lie(); return false } // sealed, but not something this list's link can open
    for (const { receipt, key: what, at, id } of receipts) {
      const says = readReceipt(receipt, host)
      if (!says || says.entry !== id) continue
      const n = inside.findIndex(e => e.id === id)
      if (n < 0) { if (says.epoch === epoch && !inside.some(e => keyOf(e) === what && isNewer(e, { created_at: at, id }))) { lie(); return false } continue }
      const seal = places[n] && readSeal(seals[places[n].in], host)
      if (seal && seal.epoch === says.epoch && seal.start !== undefined && seal.start + places[n].i !== says.place) { lie(); return false }
    }
    return true
  }

  return {
    visit, ask, check, partsOf, lists: () => [...index.keys()], get host() { return host ?? expect }, get lied() { return lied }, get connected() { return socket?.readyState === 1 }, get holding() { return { pieces: sizes.size, bytes: used() } },
    // What this device knows, for the page for nerds.
    async facts() {
      await ready
      const names = (await shelf.keys('seals')).map(name => [name, ...name.split('/')]).sort((a, b) => (a[1] < b[1] ? 1 : a[1] > b[1] ? -1 : b[2] - a[2])), newest = names[0]?.[0]
      return { host, pieces: sizes.size, bytes: used(), lists: index.size, seals: names.length, newest: newest && { name: newest, id: (await shelf.get('seals', newest)).id } }
    },
    // Checks every piece here from scratch: its entries against the seal, and the seal against the host's key.
    async recheck(key) {
      const names = await shelf.keys('pieces'), began = performance.now()
      let good = 0
      for (const name of names) { const says = readSegment(await shelf.get('pieces', name), key); if (says && nameOf(says) === name) good++ }
      return { all: names.length, good, ms: performance.now() - began }
    },
    start() { closed = false; join() },
    leave() { closed = true; socket?.close(); socket = null },
    async stop() { this.leave(); await ready; await shelf.clear('pieces'); sizes.clear(); index.clear() },
  }
}
