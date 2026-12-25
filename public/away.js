// What to do when our site can't be reached: get lists from other people's devices, and offer them what this one holds,
// through meeting points run by others. While the site works, nothing here connects to anything.
import { ask, offer, together } from './meet.js'
import { readParts } from './record.js'
import { LIST, MAX_EVENTS, listIdFor, wellFormed } from './rules.js'
import { verifyEvent } from './vendor/sign.js'

const FRESH = 30_000, nothing = { ordered: [], loose: [] }

// What another device sent, with everything that isn't genuine taken out first. Otherwise a damaged copy could take a real entry's place.
// `title` says whether the title its owner signed is in there: without that, an answer only adds to other answers.
export async function readAnswer(id, { parts, backup }, { box, host }) {
  const genuine = async e => { try { return wellFormed(e, id, await listIdFor(e.pubkey)) && verifyEvent(structuredClone(e)) } catch { return false } }
  const only = async all => { const good = []; for (const e of Array.isArray(all) ? all.slice(0, MAX_EVENTS * 2) : []) if (await genuine(e)) good.push(e); return good }
  let kept = {}
  if (backup) try { kept = await box.unshare(backup) } catch { /* not from someone with the link */ }
  const ordered = await only(kept?.ordered), loose = await only(kept?.loose), sealed = readParts(parts, id, host).map(p => box.uncover(p.e)).filter(Boolean)
  if (!ordered.length && !loose.length && !sealed.length) return null
  let title = [...ordered, ...loose].some(e => e.kind === LIST)
  for (const e of sealed) title ||= e.kind === LIST && await genuine(e)
  return { parts, ordered, loose, title }
}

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

  function find(id, how) {
    const now = asked.get(id)
    if (now?.run || (now && Date.now() - now.at < FRESH)) return now.run ?? now.got
    const old = now?.got ?? nothing
    const run = ask(relays, id, { read: a => readAnswer(id, a, how) }).then(answers => {
      const got = answers.length ? together(answers, id, { open: how.box.uncover, host: how.host }) : old, had = new Set([...old.ordered, ...old.loose].map(e => e.id))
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
    // `how` is { box, host }: what the list's link opens, and whose seals count.
    async ask(id, wait, how) {
      seen(false)
      if (!navigator.onLine) return asked.get(id)?.got ?? nothing
      const run = find(id, how)
      return wait ? run : asked.get(id)?.got ?? nothing
    },
    get gone() { return since !== null }, get helping() { return !!holder },
  }
}
