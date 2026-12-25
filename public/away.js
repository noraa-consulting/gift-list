// What to do when our site can't be reached: get lists from other people's devices, and offer them what this one holds,
// through meeting points run by others. While the site works, nothing here connects to anything.
import { ask, offer, together } from './meet.js'
import { LIST, listIdFor, wellFormed } from './rules.js'
import { verifyEvent } from './vendor/sign.js'

const FRESH = 30_000, nothing = { ordered: [], loose: [] }

//   patience: how long the site must be gone before this device offers to help, so a short hiccup contacts nobody
//   lists() and get(id): what this device can offer (see offer in meet.js)
//   onNews(id): another device had something new. onChange(): `helping` may have changed
export function outage({ relays, patience, lists, get, onNews = () => {}, onChange = () => {} }) {
  let since = null, holder = null
  const asked = new Map() // list id -> { at, got, run }

  function seen(ok) {
    if (ok) {
      if (since === null) return
      since = null; asked.clear(); holder?.leave(); holder = null
      return onChange()
    }
    if (!navigator.onLine) return // this device is offline, which says nothing about the site
    since ??= Date.now()
    if (!holder && Date.now() - since >= patience && lists().length) { holder = offer(relays, { lists, get }); onChange() }
  }

  // An answer is only any good if it has the title its owner signed.
  async function good(id, a, open) {
    const all = [a?.ordered, a?.loose, ...(Array.isArray(a?.parts) ? a.parts.map(p => p?.entries?.map?.(x => x?.e)) : [])].flatMap(x => (Array.isArray(x) ? x : []))
    for (const x of all) try { const e = open(x); if (e?.kind === LIST && wellFormed(e, id, await listIdFor(e.pubkey)) && verifyEvent(e)) return true } catch { /* keep looking */ }
    return false
  }
  function find(id, open) {
    const now = asked.get(id)
    if (now?.run || (now && Date.now() - now.at < FRESH)) return now.run ?? now.got
    const old = now?.got ?? nothing
    const run = ask(relays, id, { good: a => good(id, a, open) }).then(answers => {
      const got = answers.length ? together(answers, id, open) : old, had = new Set([...old.ordered, ...old.loose].map(e => e.id))
      asked.set(id, { at: Date.now(), got })
      if ([...got.ordered, ...got.loose].some(e => !had.has(e.id))) setTimeout(onNews, 0, id)
      return got
    })
    asked.set(id, { got: old, run })
    return run
  }

  return {
    seen,
    // With `wait`, gives the answer. Without it, gives what's known already, and onNews() says when there's more.
    async ask(id, wait, open = e => e) {
      seen(false)
      if (!navigator.onLine) return asked.get(id)?.got ?? nothing
      const run = find(id, open)
      return wait ? run : asked.get(id)?.got ?? nothing
    },
    get gone() { return since !== null }, get helping() { return !!holder },
  }
}
