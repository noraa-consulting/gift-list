// Opens, reads and changes one list. (pieces.js looks after this device's share of everyone's lists.) The pages use:
//   createList(details) -> { ownerKey, link }
//   openList(link, { guestKey, server, copy, waiting, found, receipts, others }) -> list
//   list.load() -> { state: 'ok' | 'offline' | 'missing' | 'deleted', details, items, waiting, ... }
//   list.saveDetails / saveItem / removeItem / deleteList   (owner)
//   list.claim / hold / withdraw                                    (friends and family)
import { finalizeEvent, generateSecretKey, getPublicKey, verifyEvent } from './vendor/sign.js'
import { CLAIM, ITEM, LIST, MAX_BATCH, MAX_CHANGES, accessOf, isDelete, isNewer, keyOf, listIdFor, newestOf, wellFormed } from './rules.js'
import { realDay } from './covered.js'
import { sha } from './record.js'
import { editLink, listLink, openBox, readLink } from './secret.js'

export class SaveError extends Error {}
export const byId = all => [...new Map(all.map(e => [e.id, e])).values()]
export const without = (all, taken) => { const ids = new Set(taken.map(e => e.id)); return all.filter(e => !ids.has(e.id)) }
// What `there` doesn't have, or only has an older version of.
const newsTo = (there, all) => { const have = new Map(there.map(e => [keyOf(e), e])); return all.filter(e => !have.has(keyOf(e)) || isNewer(e, have.get(keyOf(e)))) }
const inTime = all => all.sort((a, b) => a.created_at - b.created_at || (a.id < b.id ? -1 : 1))

export async function createList(details, options) {
  const ownerKey = generateSecretKey()
  const info = await readLink(editLink(ownerKey))
  await (await openList(info, typeof options === 'function' ? options(info.listId) : options)).saveDetails(details)
  return { ownerKey, info, link: listLink(info) }
}

// `copy` is this device's scrambled backup: { get() -> events[], set(events) }
// `waiting` holds changes that haven't reached the server yet, already scrambled and signed: { get() -> events[], set(events) -> whether it worked }
// `found` holds changes that came from other people's devices and that the server hasn't seen: { get, set }
// `receipts` holds what the host signed for our saves: { get() -> [{ receipt, key, at, id }], set }
// `others` is this device's link to other visitors: { ask(listId, away, box) -> { ordered: events[], loose: events[] }, check(answer, receipts) -> whether the host is being honest }
export async function openList(info, { guestKey, server = '', copy = { get: () => [], set() {} }, waiting = { get: () => [], set: () => false }, found = { get: () => [], set() {} }, receipts = { get: () => [], set() {} }, others = { ask: async () => ({ ordered: [], loose: [] }), check: async () => true } } = {}) {
  const { owner, ownerKey, listId } = info
  const box = await openBox(info)
  const me = !ownerKey && guestKey ? getPublicKey(guestKey) : null
  const opened = new Map() // event id -> unlocked content, so each is only checked once
  let events = [] // newest version of everything, in the order the server accepted it

  let news = { replaced: 0, refused: 0 } // changes that waited and then didn't make it, until load() reports them
  const saved = new Map() // newest of our own saves, so the next save always counts as newer, even within a second

  async function call(method, body) {
    const proof = receipts.get() // from before asking, so a save made meanwhile can't look like it's missing
    const res = await fetch(`${server}/api/lists/${listId}`, {
      method,
      signal: AbortSignal.timeout(10_000),
      headers: { Authorization: `Bearer ${box.token}`, ...(body && { 'Content-Type': 'application/json' }) },
      body: body && JSON.stringify(body),
    })
    const answer = await res.json().catch(() => ({}))
    // Sealed entries come covered, as strangers hold them. `raw` is what the seals prove, `events` is what's inside.
    if (method === 'GET' && Array.isArray(answer.events)) { answer.raw = answer.events; answer.inside = answer.raw.map(box.uncover); answer.events = answer.inside.filter(Boolean); answer.proof = proof }
    return { status: res.status, body: answer }
  }

  const checked = new Set() // exactly what passed, so nothing is checked twice, and nothing slips in under a known id
  async function genuine(e) {
    const text = JSON.stringify([e?.id, e?.pubkey, e?.created_at, e?.kind, e?.tags, e?.content, e?.sig])
    if (checked.has(text)) return true
    if (!wellFormed(e, listId, typeof e?.pubkey === 'string' ? await listIdFor(e.pubkey) : null) || !verifyEvent(structuredClone(e))) return false
    checked.add(text)
    return true
  }
  const onlyGenuine = async all => { const good = []; for (const e of all) if (await genuine(e)) good.push(e); return good }
  const myKey = ownerKey ? owner : me
  // Every save goes through here, so the host's receipts for our own changes are always kept.
  async function post(batch) {
    const res = await call('POST', { events: batch }), ours = new Map(batch.filter(e => e.pubkey === myKey).map(e => [e.id, e]))
    const signed = (Array.isArray(res.body.receipts) ? res.body.receipts : []).flatMap(receipt => { try { const e = ours.get(JSON.parse(receipt.content).entry); return e ? [{ receipt, key: keyOf(e), at: e.created_at, id: e.id }] : [] } catch { return [] } })
    if (signed.length) receipts.set([...receipts.get().filter(r => !signed.some(s => s.key === r.key)), ...signed])
    return res
  }
  const wipe = () => { for (const kept of [copy, waiting, found, receipts]) kept.set([]) }

  // Changes are kept on this device first, then sent. If they can't be sent now, they go with the next load().
  async function publish(kind, d, value, key, { extra = [], canWait = true } = {}) {
    const pubkey = getPublicKey(key)
    const place = `${kind}:${pubkey}:${d}`
    const previous = Math.max(0, ...[events.find(e => keyOf(e) === place), waiting.get().find(e => keyOf(e) === place), saved.get(place)].map(e => e?.created_at ?? 0))
    const event = finalizeEvent({
      kind,
      created_at: Math.max(Math.floor(Date.now() / 1000), previous + 1),
      tags: [['d', d], ['a', listId], ...extra],
      content: value ? await box.lock(value, { kind, pubkey, d }) : '',
    }, key)
    const kept = canWait && waiting.set([...waiting.get().filter(e => keyOf(e) !== place), event])
    const { sent, replaced, refused, stuck } = await send(kept ? await queue() : [event])
    if (!sent.includes(event.id)) {
      if (replaced.includes(event.id)) { news.replaced--; throw new SaveError('changed on another device') }
      const later = stuck === 'offline' || stuck === 404 || stuck === 429 || stuck >= 500
      if (!kept || !later) {
        forget([event.id])
        if (refused.includes(event.id)) news.refused--
        throw new SaveError(stuck === 'offline' ? stuck : stuck === 429 ? 'busy' : `status ${stuck ?? 409}`)
      }
    }
    saved.set(place, event)
    return event
  }

  // What's waiting, title first: the server needs it to create a list.
  const queue = async () => (await onlyGenuine(waiting.get())).sort((a, b) => (b.kind === LIST) - (a.kind === LIST))
  // Another tab may have added something meanwhile, so this only takes out what it's told to.
  function forget(ids) { const now = waiting.get(), left = now.filter(e => !ids.includes(e.id)); if (left.length < now.length) waiting.set(left) }

  // Sends changes and works out what became of each. Sending the same one twice does no harm.
  async function send(all) {
    const out = { sent: [], replaced: [], refused: [], stuck: null } // ids, and why the rest couldn't go
    for (let i = 0; i < all.length; i += MAX_BATCH) {
      const batch = all.slice(i, i + MAX_BATCH)
      try {
        const res = await post(batch)
        if (res.status !== 200 && res.status !== 409) { out.stuck = res.status; break }
        let there = batch
        if (res.status === 409 || res.body.saved < batch.length) {
          const now = await call('GET')
          if (now.status !== 200) { out.stuck = now.status; break }
          const newest = new Map(now.body.events.map(e => [keyOf(e), e]))
          there = batch.filter(e => newest.get(keyOf(e))?.id === e.id)
          for (const e of batch) if (!there.includes(e)) (newest.has(keyOf(e)) && isNewer(newest.get(keyOf(e)), e) ? out.replaced : out.refused).push(e.id)
        }
        out.sent.push(...there.map(e => e.id))
        // Keep them in the backup from now on, in case the connection drops before the next load.
        const backup = copy.get()
        if (backup.length || there.some(e => e.kind === LIST && !isDelete(e))) copy.set(newestOf([...backup, ...there]))
        forget(batch.map(e => e.id))
      } catch { out.stuck = 'offline'; break }
    }
    news.replaced += out.replaced.length; news.refused += out.refused.length
    return out
  }

  const asOwner = () => { if (!ownerKey) throw new SaveError('not the owner'); return ownerKey }
  const asGuest = () => { if (!me) throw new SaveError('not a guest'); return guestKey }

  // Sends back anything this device has that the server lost.
  async function repair(fromServer, backup) {
    const lost = newsTo(fromServer, newestOf(backup)).sort((a, b) => a.kind - b.kind) // the title comes first: the server needs it to recreate a list
    for (let i = 0; i < lost.length; i += MAX_BATCH) {
      const { status } = await post(lost.slice(i, i + MAX_BATCH))
      if (status !== 200) return false
    }
    return lost.length > 0
  }

  // The owner signs a fingerprint of the access code, so a host rebuilt from visitors' pieces knows who to let in.
  const saveDetails = details => publish(LIST, 'list', details, asOwner(), { extra: [['t', sha(box.token)]] })

  // `away` means the server can't be reached at all, so it's worth looking further afield.
  async function fromOthers(away) {
    const real = all => onlyGenuine(all.slice(0, MAX_CHANGES).map(box.uncover))
    try { const got = await others.ask(listId, away, box); return { ordered: await real(got.ordered), loose: await real(got.loose) } } catch { return { ordered: [], loose: [] } }
  }
  // An entry's content, or null if it wasn't made by someone with the link.
  async function unlock(e) {
    if (!await genuine(e)) return null
    if (!opened.has(e.id)) {
      let content = null
      try { content = await box.unlock(e.content, { kind: e.kind, pubkey: e.pubkey, d: e.tags[0][1] }) } catch { /* not ours */ }
      opened.set(e.id, content)
    }
    return opened.get(e.id)
  }
  return {
    async load() {
      const asked = call('GET') // checking what this device kept can take a moment, so ask first
      asked.catch(() => {})
      const backup = await onlyGenuine(copy.get()), strays = await onlyGenuine(found.get())
      let elsewhere = { ordered: [], loose: [] }
      let res, state = 'ok', honest = true, busy = false // `busy`: the server asked us to slow down
      try {
        res = await asked
        const isNew = !backup.length && waiting.get().some(e => e.kind === LIST) // made offline, so nobody else can have it
        if (res.status === 404 && !isNew) { elsewhere = await fromOthers(false); backup.push(...without(elsewhere.ordered, backup)) }
        if (res.status === 200 || res.status === 404) {
          // Changes made while the server was gone go in by their own time, ours included, so they land in the order people were shown.
          const mine = await queue(), late = strays.length ? inTime([...without(strays, mine), ...mine]) : []
          if (await repair(res.body.events ?? [], [...backup, ...without(late, backup)])) res = await call('GET')
          if (mine.length) {
            const { stuck } = await send(mine)
            busy = stuck === 429
            if (stuck !== 'offline') res = await call('GET')
          }
        }
      } catch { res = null }
      if (!res || res.status >= 500) elsewhere = await fromOthers(true)

      if (res?.status === 410 && await genuine(res.body.deleted) && isDelete(res.body.deleted)) {
        wipe()
        return { state: 'deleted', items: [] }
      }
      const unsent = await queue(), ids = new Set(unsent.map(e => e.id))
      if (res?.status === 200) { honest = await others.check(res.body, res.body.proof); events = newestOf([...res.body.events, ...unsent]) }
      else {
        // What the server had put in order stays in that order. Everything it never saw follows by its own time, then by id,
        // so every device that has seen the same changes agrees who was first.
        const ordered = [...backup, ...without(await onlyGenuine(copy.get()), backup)] // send() may have added to it meanwhile
        ordered.push(...without(elsewhere.ordered, ordered))
        const loose = without(byId([...strays, ...elsewhere.loose]), ordered)
        if (![...ordered, ...loose, ...unsent].some(e => e.kind === LIST)) return { state: res && res.status < 500 && res.status !== 429 ? 'missing' : 'offline', items: [] }
        if (elsewhere.ordered.length || elsewhere.loose.length) { copy.set(newestOf(ordered)); found.set(newestOf(without(loose, unsent))) }
        events = newestOf([...ordered, ...inTime(without([...loose, ...unsent], ordered))])
        if (events.some(isDelete)) { wipe(); return { state: 'deleted', items: [] } }
        state = 'offline'
      }

      const good = []
      for (const e of events) { const content = await unlock(e); if (content) good.push({ e, content }) }
      if (state === 'ok') { // only what the server has: the rest is still in `waiting`
        const safe = []
        for (const e of res.body.events) if (await unlock(e)) safe.push(e)
        copy.set(safe)
        if (strays.length) found.set(newsTo(safe, strays))
      }
      // Lists made before the shared record don't carry the access fingerprint yet. The owner's device adds it.
      const title = good.find(g => g.e.kind === LIST)
      if (ownerKey && state === 'ok' && title && !accessOf(title.e)) try { await saveDetails(title.content) } catch { /* next time */ }
      const onlyHere = ids.has(title?.e.id) && !copy.get().some(e => e.kind === LIST)
      const { replaced, refused } = news
      news = { replaced: 0, refused: 0 }
      return { state, honest, waiting: ids.size, busy: busy && ids.size > 0, onlyHere, replaced, refused, ...replay(good, me, ids) }
    },

    saveDetails,
    saveItem: async ({ id = crypto.randomUUID(), ...item }) => {
      if (enc.encode(JSON.stringify(item)).length > MOST) throw new SaveError('too long') // several choices with very long links
      return publish(ITEM, id, item, asOwner())
    },
    removeItem: ({ id, name, title = name }) => publish(ITEM, id, { name: title, removed: true }, asOwner()),
    // Can't be undone, so it never waits: it either happens now or not at all.
    deleteList: async () => { await publish(LIST, 'list', null, asOwner(), { extra: [['delete', '1']], canWait: false }); wipe() },

    // `choice` says which one, for a gift that is one of several things.
    claim: async ({ itemId, quantity = 1, name = '', choice }) => publish(CLAIM, await box.hideId(itemId), { itemId, quantity, name, ...(choice && { choice }) }, asGuest()),
    // Meaning to buy it, but not yet: kept for them until `until`. The quantity is 0 because nobody is getting it so far. That's also
    // how pages from before holds read it, so there the gift is simply still available, and never looks taken after the hold has ended.
    hold: async ({ itemId, quantity = 1, name = '', choice, until = Math.floor(Date.now() / 1000) + HOLD }) => publish(CLAIM, await box.hideId(itemId), { itemId, quantity: 0, name, hold: quantity, until, ...(choice && { choice }) }, asGuest()),
    // Signed with the same key as the claim or hold, so nobody else can undo it.
    withdraw: async itemId => publish(CLAIM, await box.hideId(itemId), { itemId, quantity: 0 }, asGuest()),
  }
}

const enc = new TextEncoder()
const MOST = 4300 // bytes of one gift that still fit in an entry once scrambled (MAX_CONTENT in rules.js)
export const MOST_CHOICES = 6
export const HOLD = 3 * 24 * 60 * 60 // seconds a gift is kept for someone who hasn't bought it yet
const validQuantity = n => Number.isInteger(n) && n >= 1 && n <= 99
const text = (v, max) => typeof v === 'string' ? v.trim().slice(0, max) : ''

const either = new Intl.ListFormat('en', { type: 'disjunction' })
const product = c => ({ name: text(c.name, 200), url: text(c.url, 2000), price: text(c.price, 40), picture: text(c.picture, 500), noPicture: c.noPicture === true })
// A gift can be one of several things. The first is the gift itself, so a page from before this existed still shows something true.
// The others are in `others`, each with its own id. Whichever is picked, the claim is for the gift, so they're all taken together.
function choicesOf(c) {
  const seen = new Set(['first']), others = (Array.isArray(c.others) ? c.others : []).filter(o => o && typeof o.id === 'string' && /^[\w-]{1,64}$/.test(o.id) && !seen.has(o.id) && seen.add(o.id) && text(o.name, 200)).slice(0, MOST_CHOICES - 1)
  // `first` says which one the gift itself is, once the original first one has been taken out.
  const all = [{ id: text(c.first, 64) && !seen.has(c.first) ? c.first : 'first', ...product(c) }, ...others.map(o => ({ id: o.id, ...product(o) }))]
  return { all, choices: others.length ? all : [] } // `choices` is empty for an ordinary gift
}

// Turns the server's ordered entries into what people see. First come, first served.
// `unsent` has the ids of entries that are only on this device so far.
export function replay(entries, me = null, unsent = new Set(), now = Date.now() / 1000) {
  const of = kind => entries.filter(x => x.e.kind === kind)
  const claims = of(CLAIM).filter(x => validQuantity(x.content.quantity)) // 0 = changed their mind
  const held = of(CLAIM).filter(x => x.content.quantity === 0 && validQuantity(x.content.hold) && Number.isFinite(x.content.until)).map(x => ({ ...x, until: Math.min(x.content.until, x.e.created_at + HOLD) })) // nobody can hold one for longer
  const d = of(LIST).at(-1)?.content ?? {}
  const details = { title: text(d.title, 80), when: text(d.when, 80), note: text(d.note, 300), look: text(d.look, 20), theme: text(d.theme, 40), years: Number.isInteger(d.years) ? d.years : null,
    day: realDay(d.day), show: d.show === true } // the day of the event, and whether the maker wants to see what's bought before it's over (see covered.js)

  const unsure = new Set(entries.filter(x => unsent.has(x.e.id)).map(x => x.e.kind === CLAIM ? x.content.itemId : x.e.tags[0][1]))

  const items = of(ITEM).filter(x => text(x.content.name, 200)).map(({ e, content: c }) => {
    const id = e.tags[0][1]
    const { all, choices } = choicesOf(c), quantity = !choices.length && validQuantity(c.quantity) ? c.quantity : 1 // one of several things is always just one
    let remaining = quantity
    const seen = new Set()
    const itemClaims = claims.filter(x => x.content.itemId === id && !seen.has(x.e.pubkey) && seen.add(x.e.pubkey)).map(({ e: ce, content }) => {
      const secured = Math.min(content.quantity, remaining)
      remaining -= secured
      return { id: ce.id, at: ce.created_at, name: text(content.name, 60), quantity: content.quantity, secured, mine: ce.pubkey === me, choice: all.find(o => o.id === (content.choice ?? 'first')) ?? null } // secured < quantity: someone got there first
    })
    // Whoever is getting it comes before anyone who only means to. `remaining` counts what nobody is getting yet, `free` what this person could still take.
    let left = remaining, free = remaining
    const forThis = held.filter(x => x.content.itemId === id)
    const choiceOf = c => all.find(o => o.id === (c.choice ?? 'first')) ?? null, over = forThis.find(x => x.e.pubkey === me && x.until <= now)?.content
    const holds = forThis.filter(x => x.until > now).map(({ e: he, content, until }) => {
      const secured = Math.min(content.hold, left), mine = he.pubkey === me
      left -= secured
      if (!mine) free -= secured
      return { id: he.id, name: text(content.name, 60), quantity: content.hold, secured, mine, until, choice: choiceOf(content) }
    }).filter(h => h.secured || h.mine)
    return {
      id, ...product(c), first: all[0].id, choices, title: choices.length ? either.format(choices.map(o => o.name)) : text(c.name, 200), quantity, exact: c.exact === true, want: [1, -1].includes(c.want) ? c.want : 0,
      removed: c.removed === true, added: Number.isFinite(c.added) ? c.added : e.created_at, remaining, claims: itemClaims, holds, free, ended: over ? { name: text(over.name, 60), quantity: over.hold, choice: choiceOf(over) } : null, // this person's own hold, once it's over
       waiting: unsure.has(id),
    }
  })
    // A gift taken off the list stays visible to anyone who already said they'd get it, or is holding it.
    .filter(i => !i.removed || [...i.claims, ...i.holds].some(c => c.mine))
    // Most wanted first (`want` is 1, 0 or -1), then newest first.
    .sort((a, b) => b.want - a.want || b.added - a.added || (a.id < b.id ? -1 : 1))
  return { details, items }
}
