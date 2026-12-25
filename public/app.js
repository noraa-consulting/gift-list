import { looks, parcel } from './art.js'
import { outage } from './away.js'
import { createList, openList, SaveError } from './store.js'
import { linkReader, tidyLink } from './linkname.js'
import { pictureLoads } from './picture.js'
import { hosting, memoryShelf, openShelf } from './pieces.js'
import { editLink, listLink, readLink, toBytes, toText } from './secret.js'
import { shops } from './shops/index.js'
import { generateSecretKey } from './vendor/sign.js'
import { COPY, LOOK_EVERY, PATIENCE, RELAYS, onCopy, server } from './where.js'

const { askShop, canAsk, nameFromLink, pictureTip, pictureUrl } = linkReader(shops)
const anonymous = picture => !!shops.find(s => picture.startsWith(`${s.pictureHost}/`))?.anonymous
const withPictures = new Intl.ListFormat('en').format(shops.filter(s => s.pictureHost).map(s => s.name))
// Most pictures come from the link. A few are addresses the shop gave when the gift was added, which must be the shop's own.
const pictureOf = i => pictureUrl(i.url) || (shops.some(s => s.ask && i.picture?.startsWith(`${s.pictureHost}/`)) ? i.picture : '')

// Browsers only allow scrambling on secure pages, so move there if someone typed the address without the s.
if (!window.isSecureContext && location.protocol === 'http:') location.replace(location.href.replace('http:', 'https:'))

// Nobody may show this page inside theirs. Our own site also says so in its headers, which the copy on GitHub can't.
if (window.top !== window.self) { document.body.replaceChildren(); throw new Error('This page can’t be shown inside another one.') }

/* ---------- Safe HTML: everything put into html`` is escaped unless it is html`` itself ---------- */
class Safe { constructor(s) { this.s = s } toString() { return this.s } }
const esc = v => String(v).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`)
const show = v => v instanceof Safe ? v.s : Array.isArray(v) ? v.map(show).join('') : v === null || v === undefined || v === false ? '' : esc(v)
const html = (parts, ...values) => new Safe(parts.reduce((out, p, i) => out + show(values[i - 1]) + p))
const drawing = svg => new Safe(svg) // only for art.js and the icons below
const app = document.getElementById('app')
const $ = selector => app.querySelector(selector)

const tick = drawing('<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 8.6l3.3 3.3L13 4.8"/></svg>')
const iconSimilar = drawing('<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><rect x="2.5" y="2.5" width="10" height="10" rx="1.5"/><path d="M15 7.5h1a1.5 1.5 0 0 1 1.5 1.5v7a1.5 1.5 0 0 1-1.5 1.5H9A1.5 1.5 0 0 1 7.5 16v-1" stroke-linecap="round" stroke-dasharray="2.6 2.6"/></svg>')
const iconExact = drawing('<svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="7.6" fill="none" stroke="currentColor" stroke-width="1.6"/><circle cx="10" cy="10" r="3.8" fill="currentColor"/></svg>')
const iconAlert = drawing('<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="M12 6.5v7M12 17.2v.1"/></svg>')

/* ---------- What this device remembers ---------- */
const memory = {
  get(key, otherwise = null) { try { return JSON.parse(localStorage.getItem(`gift:${key}`)) ?? otherwise } catch { return otherwise } },
  set(key, value) { try { localStorage.setItem(`gift:${key}`, JSON.stringify(value)); return true } catch { return false } },
  drop(key) { try { localStorage.removeItem(`gift:${key}`) } catch { /* nothing to forget */ } },
}
// This device's share of the hosting (see pieces.js). It starts after the page is up, so it never slows a list down.
const helping = (async () => {
  const shelf = await openShelf(), pieces = hosting({ server, shelf: shelf ?? memoryShelf(), onLie: () => { const b = $('#doubt'); if (b) b.hidden = false } })
  if (memory.get('help', true)) pieces.join()
  return { pieces, keeps: !!shelf }
})()
async function help() {
  const { pieces, keeps } = await helping, line = navigator.connection
  if (!memory.get('help', true)) return
  try { await pieces.visit(keeps && !line?.saveData && line?.type !== 'cellular') } catch (err) { console.warn(err) }
}
document.addEventListener('change', async ev => {
  if (ev.target.id !== 'help') return
  memory.set('help', ev.target.checked)
  if (ev.target.checked) location.reload()
  else (await helping).pieces.stop()
})
const photos = new Map() // picture address -> whether it loads
// Where one list is kept on this device: `copy` is a backup, `waiting` is changes that haven't been sent yet,
// and `found` is changes from other people's devices that our site hasn't seen. All are scrambled.
const keptHere = id => ({
  copy: { get: () => memory.get(`copy:${id}`, []), set: v => memory.set(`copy:${id}`, v), clear: () => memory.drop(`copy:${id}`) },
  waiting: { get: () => memory.get(`unsent:${id}`, []), set: v => v.length ? memory.set(`unsent:${id}`, v) : (memory.drop(`unsent:${id}`), true) },
  found: { get: () => memory.get(`found:${id}`, []), set: v => (v.length ? memory.set(`found:${id}`, v) : memory.drop(`found:${id}`)) },
  receipts: { get: () => memory.get(`receipts:${id}`, []), set: v => (v.length ? memory.set(`receipts:${id}`, v) : memory.drop(`receipts:${id}`)) },
  server,
})
const lookOf = d => looks[d?.look] ? d.look : 'general'
function remember(listId, change) {
  const all = memory.get('lists', {})
  if (change) all[listId] = { ...all[listId], ...change }
  else delete all[listId]
  memory.set('lists', all)
}

/* ---------- Messages ---------- */
let clearing
function say(text, bad = false) {
  const s = $('.status')
  if (!s) return
  s.textContent = text
  s.className = `status${bad ? ' bad' : ''}`
  clearTimeout(clearing)
  if (text && !bad) clearing = setTimeout(() => { s.textContent = '' }, 4000)
}
const status = html`<p class="status" role="status"></p>`
let busy = false
const whyNot = err => {
  const why = err instanceof SaveError ? err.message : ''
  if (why === 'offline') return 'Couldn’t save that. Check your internet connection and try again.'
  if (why === 'busy') return 'Too many changes were made at once, so that wasn’t saved. Wait a minute, then try again.'
  if (why === 'changed on another device') return 'This was just changed on another phone or computer. Reload the page, then try again.'
  if (why === 'status 409') return 'This list is full, so that wasn’t saved.'
  return 'Something went wrong, so that wasn’t saved. Please try again.'
}
// Runs one action at a time. Technical detail goes to the console, never onto the page.
async function doing(work, done = '') {
  if (busy) return false
  busy = true
  say('Saving…')
  try { await work(); const said = typeof done === 'function' ? done() : done; if (said !== null) say(said); return true }
  catch (err) { console.error(err); say(whyNot(err), true); return false }
  finally { busy = false }
}
async function copyText(text, done) {
  try { await navigator.clipboard.writeText(text); say(done) } catch { say('Couldn’t copy. Press and hold the link to copy it instead.', true) }
}

/* ---------- Pieces of the page ---------- */
const isWebLink = url => { try { return ['http:', 'https:'].includes(new URL(url).protocol) } catch { return false } }
const setLook = look => { document.body.className = `gl t-${look}` }
const header = (d, tag = 'h1') => {
  const look = looks[lookOf(d)], art = drawing(look.art(d.years))
  return html`<header class="head">${look.artLast ? '' : art}<div class="head-text">${tag === 'h1' ? html`<h1>${d.title || 'Gift list'}</h1>` : ''}${d.when && html`<p class="when">${d.when}</p>`}${d.note && html`<p class="note">${d.note}</p>`}</div>${look.artLast ? art : ''}</header>`
}
const choiceLine = i => html`<p class="choice">${i.exact ? iconExact : iconSimilar}<span>${i.exact ? 'This exact one, please. Any shop is fine.' : isWebLink(i.url) ? 'Something similar is fine. The link is just an example.' : 'Something similar is fine.'}</span></p>`
const names = claims => new Intl.ListFormat('en').format(claims.map(c => (c.name || 'Someone') + (c.quantity > 1 ? ` (${c.quantity})` : '')))
const getting = claims => claims.length ? `${names(claims)} ${claims.length > 1 ? 'are' : 'is'} getting this.` : ''
const pick = (id, n) => (parseInt(id.replace(/\W/g, '').slice(0, 6), 36) || 0) % n // same paper for a gift every time
const wrapping = (look, i, tie) => drawing(parcel(look, pick(i.id, 4), pick([...i.id].reverse().join(''), 3), tie))
const facts = i => html`<p class="facts">${i.price && html`<b>${i.price}${i.quantity > 1 ? ' each' : ''}</b>`}<span>Wants ${i.quantity}</span></p>`

const withoutCookies = picture => anonymous(picture) && new Safe('crossorigin="anonymous"')
// The picture's name is always next to it, so screen readers skip the picture itself.
const giftArt = (look, i, tie, photo) => photo ? html`<img class="photo" src="${photo}" ${withoutCookies(photo)} alt="">` : html`<span class="parcel">${wrapping(look, i, tie)}</span>`

function giftRow(look, i, { owner = false, spoil = false, kept = [], photo }) {
  const mine = i.claims.find(c => c.mine), others = i.claims.filter(c => !c.mine)
  const taken = i.quantity - i.remaining, seeClaims = !owner || spoil
  const beaten = mine && !i.removed && mine.secured < mine.quantity && !kept.includes(mine.id)
  const tie = !seeClaims || beaten ? 0 : mine || !i.remaining ? 2 : taken ? 1 : 0
  const still = i.quantity > 1 && i.remaining ? html`<strong>${i.remaining} of ${i.quantity} still needed.</strong>` : ''
  let state = ''
  if (i.removed) state = html`<strong>This was taken off the list</strong> after you said you’d get it. Check with them before you buy it.`
  else if (beaten) state = getting(others)
  else if (mine) state = html`<strong>You’re getting ${mine.quantity > 1 ? mine.quantity : 'this'}.</strong> ${others.length ? `So ${others.length > 1 ? 'are' : 'is'} ${names(others)}.` : ''} ${still}`
  else if (!i.remaining) state = html`<strong>${getting(others)}</strong>`
  else state = others.length || still ? html`${getting(others)} ${still}` : owner ? 'No one is getting this yet.' : ''
  const name = isWebLink(i.url) ? html`<a href="${i.url}" target="_blank" rel="noopener noreferrer">${i.name}</a>` : i.name

  let act = ''
  if (owner) act = html`<div class="act"><div><button class="text" data-act="edit" data-id="${i.id}" aria-label="Change ${i.name}">Change</button><button class="text" data-act="remove" data-id="${i.id}" aria-label="Take off the list: ${i.name}">Take off the list</button></div></div>`
  else if (beaten) act = html`<div class="beaten"><p>${iconAlert}<span>${mine.secured ? `Only ${mine.secured} more ${mine.secured > 1 ? 'were' : 'was'} needed, and you picked ${mine.quantity}.` : 'Someone else got to this first.'} Are you still getting it?</span></p><div class="act"><button class="btn" data-act="drop" data-id="${i.id}" aria-label="No, I’m not getting ${i.name}">No, I’m not</button><button class="btn quiet" data-act="keep" data-id="${mine.id}" data-gift="${i.id}" aria-label="Yes, I still am getting ${i.name}">Yes, I still am</button></div></div>`
  else if (mine) act = html`<div class="act"><button class="btn quiet" data-act="drop" data-id="${i.id}" aria-label="${i.removed ? 'OK, I won’t get it' : 'I’m not getting this'}: ${i.name}">${i.removed ? 'OK, I won’t get it' : 'I’m not getting this'}</button></div>`
  else if (i.remaining) act = html`<div class="act"><button class="btn" data-act="get" data-id="${i.id}" aria-label="I’m getting this: ${i.name}">I’m getting this</button></div>`

  return html`<li data-gift="${i.id}" class="item ${mine && !beaten ? 'is-mine' : ''}"><div class="stage">${giftArt(look, i, tie, photo(i))}${tie > 1 && html`<span class="badge">${tick}</span>`}</div>
    <div class="info"><h3 class="name">${name}</h3>${facts(i)}${choiceLine(i)}${seeClaims && html`${i.quantity > 1 && !beaten && !i.removed && html`<div class="pips" aria-hidden="true">${Array.from({ length: i.quantity }, (_, n) => html`<span class="pip ${n < taken ? 'on' : ''}">${n < taken ? tick : ''}</span>`)}</div>`}${state && html`<p class="state">${state}</p>`}`}${i.waiting && html`<p class="unsent">${owner || i.removed ? 'Not sent yet.' : mine ? 'Not sent yet, so someone else could still pick it first.' : 'Not sent yet, so others still see that you’re getting it.'}</p>`}</div>${act}</li>`
}

// Swaps in new content without losing the keyboard position.
function redraw(target, content) {
  const on = document.activeElement, at = target.contains(on) && on.dataset.act && { ...on.dataset }
  target.innerHTML = show(content)
  if (!at) return
  // Same button, or the one that replaced it, or the heading if the gift has gone.
  const next = target.querySelector(`[data-act="${at.act}"][data-id="${CSS.escape(at.id)}"]`) ?? target.querySelector(`li[data-gift="${CSS.escape(at.gift ?? at.id)}"] button`) ?? $('#count') ?? $('h1')
  if (!next.matches('button')) next.tabIndex = -1
  next.focus({ preventScroll: true })
}

/* ---------- Title, date and look: used for new lists and for changes ---------- */
const detailsForm = (d, button) => html`<form class="form" id="details-form">
  <label class="field wide half">What’s the list for?<input name="title" required maxlength="80" autocomplete="off" value="${d.title ?? ''}" placeholder="Theo is turning seven"></label>
  <label class="field wide half">Date (optional)<input name="when" maxlength="80" autocomplete="off" value="${d.when ?? ''}" placeholder="Party on Saturday 13 March"></label>
  <fieldset class="pick-look wide"><legend class="field">Pick a look</legend><div class="looks">${Object.entries(looks).map(([k, l]) => html`<label><input type="radio" name="look" value="${k}" ${k === lookOf(d) ? new Safe('checked') : ''}>${drawing(l.icon)}<span>${l.label}</span><i class="chosen">${tick}</i></label>`)}</div></fieldset>
  <label class="field wide" data-years hidden><span></span><input name="years" type="number" min="1" max="120" value="${d.years ?? ''}"></label>
  <label class="field wide">A short note (optional)<textarea name="note" maxlength="300">${d.note ?? ''}</textarea></label>
  <button class="btn wide">${button}</button></form>`
function wireDetails(form, save) {
  const years = form.querySelector('[data-years]')
  const update = () => { const label = looks[form.elements.look.value].years; years.hidden = !label; years.firstElementChild.textContent = label ?? '' }
  form.addEventListener('change', update); update()
  form.onsubmit = e => {
    e.preventDefault()
    const f = Object.fromEntries(new FormData(form))
    if (!f.title.trim()) return say('Give your list a name first.', true)
    save({ title: f.title.trim(), look: f.look, when: f.when.trim(), note: f.note.trim(), years: !years.hidden && f.years ? Number(f.years) : null })
  }
}

/* ---------- The foot of every page ---------- */
const foot = () => html`<section class="wrap about" aria-label="About this site"><p id="helping" role="status" ${gone.helping ? '' : new Safe('hidden')}>Our site can’t be reached right now. While this page is open, your device is helping others get their lists back. They meet through services run by others, who can see your internet address but no lists.</p><p>We can’t read your list. It’s scrambled on your device before it’s saved.</p>
  <details class="panel"><summary>How this site works, and why it’s different</summary><ul>
    <li><b>Who runs this site.</b> Noraa Consulting. When we say “we”, that’s who we mean.</li>
    <li><b>Only people with the link can read a list.</b> Your browser scrambles everything before sending it to us. This is called encryption. What’s needed to unscramble it is in the link itself, in a part that browsers never send to websites. So we store your list, but we can’t read it.</li>
    <li><b>The link works like a house key.</b> Anyone who has it can open the list, so only send it to people you trust.</li>
    <li><b>No sign-up, no ads, and nothing earned from what you buy.</b> Many wish list sites ask everyone to make an account, show ads, or get paid when someone buys through their links. Here, the links are exactly the ones that were pasted in, and Noraa Consulting earns nothing from them.</li>
    <li><b>Pictures come straight from the shop.</b> We don’t keep them. The shop can tell that someone’s device looked at the product or its picture, but it isn’t told whose list it’s on.</li>
    <li><b>Visitors help keep the lists safe.</b> All the lists are kept in one long, scrambled record. We have a full copy, and each visitor’s device keeps a few small pieces of it. If we ever lose something, those pieces are used to put it back. Your device can’t read the pieces it keeps, and other visitors can’t read yours. They take up to 5 MB of space.</li>
    <li><b>It works without internet.</b> Your device keeps this site and the lists you’ve opened, so you can still see and change them. Changes wait on your device, scrambled, and are sent the next time the site is open and you’re online. If two people pick the same gift, the first one to reach us gets it.</li>
    <li><b>If this site goes away, your list doesn’t have to.</b> The same page is kept at <a href="${COPY}">a second address</a>, on GitHub’s computers. Your links work there too: swap everything before the # for that address. People who have your list open can then pass it to each other through meeting points run by others. Those can see internet addresses, but not lists. They’re used only when we can’t be reached. You can also save a list as a file.</li>
    <li><b>Closing a list is for good.</b> Nobody can open it here again, and we erase what’s in it. Scrambled copies that other people’s devices already hold may stay there.</li>
    <li><b>What can still be seen.</b> We can tell when a list is opened or changed and roughly how big it is, but not what it says. A visitor who examined the pieces on their device could see when lists changed, but not what they say or whose they are. Cloudflare, the company that stores the lists for us, can also see visitors’ internet addresses, as with any website.</li>
    <li><b>Everyone can check our work.</b> We sign each part of the record, so if we changed something later, visitors’ devices could notice and warn you.</li>
  </ul><label class="reveal"><input type="checkbox" role="switch" id="help" ${memory.get('help', true) ? new Safe('checked') : ''}><span>Let this device keep pieces of the record</span></label></details></section>
  <footer class="wrap foot"><p>Gift list, by <b>Noraa Consulting</b></p><p class="foot-links"><a href="#">Make a gift list</a><a href="#nerds">For nerds: how it’s built</a></p></footer>`

/* ---------- Start page ---------- */
const myLists = () => Object.entries(memory.get('lists', {})).reverse().map(([id, l]) => html`<li><a href="${l.link}">${l.title || 'Gift list'}<span>${l.own ? 'You made this' : 'Shared with you'}${l.check ? '. Something changed: please check it' : memory.get(`unsent:${id}`) ? '. Has changes that aren’t sent yet' : ''}</span></a></li>`)
function startPage() {
  setLook('general')
  document.title = 'Gift list'
  const lists = Object.values(memory.get('lists', {})).reverse()
  app.innerHTML = show(html`${header({ title: 'Make a gift list', note: 'Add what you’d like, from any shop. Then send one link to friends and family, so no one buys the same thing twice. Nobody needs to sign up.' })}
    <div class="wrap start">
    ${lists.length ? html`<section><h2>Your lists on this device</h2><ul class="mine-lists">${myLists()}</ul></section><h2>Make a new list</h2>` : ''}
    ${detailsForm({}, 'Make my list')}
    <details class="panel" id="have" ${onCopy ? new Safe('open') : ''}><summary>Already have a list?</summary><p>${onCopy ? 'This is the second address, for when the main one can’t be reached. Paste any gift list link to open it here.' : 'Paste its link to open it.'}</p>
      <form class="form" id="link-form"><label class="field wide">Your link<input name="link" required autocomplete="off" placeholder="https://"></label><button class="btn wide">Open the list</button></form>
      <p>Or open a copy that was saved as a file.</p><div class="act"><label class="btn quiet pick-file">Open a saved copy<input type="file" class="open-file" accept=".giftlist,application/json"></label></div></details></div>${foot()}${status}`)
  $('#link-form').onsubmit = async e => {
    e.preventDefault()
    const text = e.target.elements.link.value.trim(), hash = text.slice(text.indexOf('#'))
    try { await readLink(hash); location.hash = hash } catch { say('That link doesn’t open a gift list. Part of it may be missing.', true) }
  }
  wireDetails($('#details-form'), details => doing(async () => {
    const made = await createList(details, keptHere)
    memory.set(`own:${made.info.listId}`, toText(made.ownerKey))
    remember(made.info.listId, { title: details.title, link: made.link, own: true })
    location.hash = made.link
  }))
}

/* ---------- A list as a file ---------- */
const filePanel = html`<details class="panel" id="file"><summary>Save a copy of this list as a file</summary><p>For if our site ever goes away. You can open the file on another device, or send it to someone who has no other way to get the list. Anyone who has the file can read the list, just like the link.</p>
  <div class="act"><button class="btn quiet" id="save-file" type="button">Save a copy</button><label class="btn quiet pick-file">Open a saved copy<input type="file" class="open-file" accept=".giftlist,application/json"></label></div></details>`
function saveFile(id, link, title) {
  const { copy, waiting, found } = keptHere(id)
  const file = new Blob([JSON.stringify({ type: 'gift-list', version: 1, link, ordered: copy.get(), loose: [...found.get(), ...waiting.get()] })], { type: 'application/json' })
  const a = document.createElement('a')
  a.href = URL.createObjectURL(file)
  a.download = `${(title || 'Gift list').replace(/[^\p{L}\p{N} ]/gu, '').trim().slice(0, 60) || 'Gift list'}.giftlist`
  a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 10_000)
}
// Everything in a file is checked again when the list opens, exactly like what comes from another device.
async function openFile(file) {
  try {
    if (file.size > 10_000_000) throw new Error('too big')
    const { type, link, ordered, loose } = JSON.parse(await file.text())
    if (type !== 'gift-list' || ![ordered, loose].every(x => Array.isArray(x) && x.length <= 1500)) throw new Error('not a list')
    const info = await readLink(link), clean = listLink(info), kept = keptHere(info.listId)
    if (info.ownerKey) throw new Error('not a shared link')
    if (kept.copy.get().length) kept.found.set([...new Map([...kept.found.get(), ...ordered, ...loose].map(e => [e.id, e])).values()])
    else { kept.copy.set(ordered); kept.found.set(loose) }
    remember(info.listId, { link: clean })
    if (location.hash === clean) route().then(announce)
    else location.hash = clean
  } catch (err) { console.warn(err); say('That file isn’t a saved gift list, or it’s damaged.', true) }
}
document.addEventListener('change', ev => { if (ev.target.matches('.open-file') && ev.target.files[0]) { openFile(ev.target.files[0]); ev.target.value = '' } })

/* ---------- Changes made without internet ---------- */
// Other people's devices. `away` means our site can't be reached, so it's time to look for them elsewhere.
const visitors = pieces => ({
  async ask(id, away, open) {
    const near = (await pieces.ask(id)).map(open).filter(Boolean)
    if (!away) return { ordered: near, loose: [] }
    const far = await gone.ask(id, !near.length && !memory.get(`copy:${id}`) && !memory.get(`unsent:${id}`), open), have = new Set(near.map(e => e.id))
    return { ordered: [...near, ...far.ordered.filter(e => !have.has(e.id))], loose: far.loose }
  },
  check(answer, receipts) { gone.seen(true); return pieces.check(answer, receipts) },
})
const gone = outage({
  relays: RELAYS, patience: PATIENCE,
  lists: () => [...new Set([...Object.keys(memory.get('lists', {})), ...(memory.get('help', true) ? held?.lists() ?? [] : [])])],
  get: async id => ({ mine: !!memory.get('lists', {})[id], parts: memory.get('help', true) ? await held?.partsOf(id) : [], ordered: memory.get(`copy:${id}`, []), loose: [...memory.get(`found:${id}`, []), ...memory.get(`unsent:${id}`, [])] }),
  onNews: id => { if (id === openId) dispatchEvent(new Event('news')) },
  onChange: () => { const p = $('#helping'); if (p) p.hidden = !gone.helping },
})
let held = null, lastLook = 0
helping.then(h => { held = h.pieces })
// Notices when our site has gone, even on pages that don't show a list. A lost connection is the first sign.
setInterval(async () => {
  if (!held || document.hidden) return
  if (!gone.gone && (held.connected || Date.now() - lastLook < 60_000)) return
  lastLook = Date.now()
  let ok = false
  try { ok = (await fetch(`${server}/api/numbers`, { signal: AbortSignal.timeout(8000) })).status < 500 } catch { /* gone */ }
  gone.seen(ok)
}, LOOK_EVERY)
const lost = i => i.claims.some(c => c.mine && c.secured < c.quantity)
let openId = null, sending = false
// The open list sends its own changes. This sends the ones for every other list on this device.
async function sendOthers() {
  if (sending) return
  sending = true
  try {
    for (const [id, l] of Object.entries(memory.get('lists', {}))) {
      const mine = memory.get(`unsent:${id}`)
      if (!mine || id === openId) continue
      try {
        const me = memory.get(`me:${id}`)
        const list = await openList(await readLink(l.link), { guestKey: me && toBytes(me), others: visitors((await helping).pieces), ...keptHere(id) })
        const was = new Set(mine.map(e => e.id)), now = await list.load()
        if (now.state === 'deleted' || now.replaced || now.refused || now.items.some(i => lost(i) && i.claims.some(c => c.mine && was.has(c.id)))) remember(id, { check: true })
      } catch (err) { console.warn(err) }
    }
  } finally { sending = false }
  const shown = $('.mine-lists')
  if (shown && !shown.contains(document.activeElement)) shown.innerHTML = show(myLists())
}
addEventListener('online', sendOthers)

/* ---------- A list ---------- */
let current = 0 // goes up whenever another page opens, so old ones stop refreshing
async function listPage(info, turn) {
  const id = info.listId
  if (info.ownerKey) {
    // Keep the editing key on this device, and put the safe link in the address bar in case it gets copied.
    memory.set(`own:${id}`, toText(info.ownerKey))
    history.replaceState(null, '', listLink(info))
  } else if (memory.get(`own:${id}`)) info = await readLink(editLink(toBytes(memory.get(`own:${id}`))))
  const owner = !!info.ownerKey, link = listLink(info)
  let guestKey = null
  if (!owner) {
    if (!memory.get(`me:${id}`)) memory.set(`me:${id}`, toText(generateSecretKey()))
    guestKey = memory.get(`me:${id}`) ? toBytes(memory.get(`me:${id}`)) : generateSecretKey()
  }
  try { caches.delete(`gift-pictures-${id}`).catch(() => {}) } catch { /* nothing kept */ } // an early version kept pictures here
  openId = id
  const { pieces } = await helping
  const list = await openList(info, { guestKey, others: visitors(pieces), ...keptHere(id) })

  app.innerHTML = show(html`<p class="empty wrap">Opening the list…</p>${status}`)
  let view = await list.load(), before = '', loads = 0
  if (turn !== current) return
  if (view.state === 'missing' || view.state === 'deleted') {
    if (view.state === 'deleted') { for (const k of ['own', 'me', 'copy', 'unsent', 'found', 'receipts']) memory.drop(`${k}:${id}`) }
    remember(id, null)
    return messagePage(view.state === 'deleted' ? 'This list has been closed' : 'This list can’t be found', view.state === 'deleted' ? 'The person who made it closed it.' : 'The link may be incomplete. Ask for it to be sent again.')
  }
  if (view.state === 'offline' && !view.items.length && !view.details) return messagePage('Can’t open the list right now', 'Check your internet connection, then try again.', true)

  const find = itemId => view.items.find(i => i.id === itemId)
  const spoil = () => !!$('#spoil')?.checked
  const photo = i => !i.noPicture && photos.get(pictureOf(i)) ? pictureOf(i) : ''
  function draw() {
    const d = view.details, look = lookOf(d)
    setLook(look)
    document.title = d.title || 'Gift list'
    remember(id, { title: d.title, link, own: owner, check: false })
    const away = view.state === 'offline', n = view.waiting
    $('#banner').hidden = !away && !n
    const meeting = away && gone.gone && navigator.onLine
    const text = meeting ? `Our site can’t be reached, so your device is getting this list from other people’s devices. They meet through services run by others, who can see your internet address but not your list.${n ? ` ${n === 1 ? 'One change you made is' : `${n} changes you made are`} shared the same way while this page is open.` : ''}`
      : !n ? 'We can’t connect right now, so this may be out of date.'
      : `${away ? 'We can’t connect right now. ' : ''}${n === 1 ? 'One change is' : `${n} changes are`} saved on this device, but not sent yet. We’ll send ${n === 1 ? 'it' : 'them'} when you’re online and this site is open.${view.onlyHere ? ' Until then, nobody else can open this list.' : ''}`
    if ($('#banner').textContent !== text) $('#banner').textContent = text // the same words aren't read out twice
    $('#doubt').hidden = view.honest !== false && !pieces.lied
    if (owner) $('#title').textContent = d.title || 'Gift list'
    else {
      redraw($('#header'), header(d))
      const open = view.items.filter(i => i.remaining && !i.removed).length, all = view.items.filter(i => !i.removed).length
      $('#count').textContent = !all ? 'Nothing on this list yet' : open ? `${open} of ${all} gifts still needed` : 'Every gift has been picked'
      $('#hint').hidden = !open
    }
    redraw($('#gifts'), view.items.length ? view.items.map(i => giftRow(look, i, { owner, spoil: spoil(), kept: memory.get('kept', []), photo })) : owner ? html`<li class="empty">Nothing here yet. Add your first gift.</li>` : '')
  }
  async function refresh() {
    const n = ++loads, next = await list.load()
    if (turn !== current || n !== loads) return
    if (next.state === 'deleted' || next.state === 'missing') return route()
    if (next.state === 'offline' && !next.details) return
    const was = view
    view = next
    const now = JSON.stringify(view)
    if (now !== before) { before = now; draw() }
    loadPhotos()
    tell(was)
  }
  let bad = false // whether tell() said something that shouldn't be covered up by “Saved.”
  // Says what became of changes that had been waiting.
  function tell(was) {
    const beaten = view.items.find(i => !i.waiting && lost(i) && was.items.find(w => w.id === i.id)?.waiting)
    bad = !!(view.refused || beaten || view.replaced)
    if (view.refused) say('This list is full, so some of your changes couldn’t be saved.', true)
    else if (beaten) say(`Someone else got to “${beaten.name}” before your choice was sent.`, true)
    else if (view.replaced) say('One of your changes wasn’t used, because a newer one was made on another phone or computer.', true)
    else if (was.waiting && !view.waiting) say('Your changes have been sent.')
  }
  // Gifts show a drawing until their picture is known to load. Each is tried once per visit.
  let soon
  function loadPhotos() {
    for (const url of new Set(view.items.filter(i => !i.noPicture).map(pictureOf))) {
      if (!url || photos.has(url)) continue
      photos.set(url, false)
      pictureLoads(url, anonymous(url)).then(ok => {
        if (!ok) return
        photos.set(url, true)
        clearTimeout(soon)
        soon = setTimeout(() => { if (turn === current) draw() }, 60)
      })
    }
  }
  const act = (work, done) => doing(async () => { await work(); before = ''; bad = false; await refresh() }, () => bad ? null : view.waiting ? 'Saved on this device. We’ll send it when you’re online.' : typeof done === 'function' ? done() : done)

  const banner = html`<p class="banner" id="banner" role="status" hidden></p><p class="banner" id="doubt" role="alert" hidden>Something about this list doesn’t add up. Check with the person who made it before you buy anything.</p>`
  if (owner) {
    app.innerHTML = show(html`${banner}<div class="maker-head"><div><h1 class="h" id="title"></h1><a class="more" href="#">Make another list</a></div><div class="share"><p>Anyone you send the link to can see your list.</p><button class="btn" id="copy-list" type="button">Copy link for friends and family</button></div></div>
      <div class="wrap">
        <details class="panel ${memory.get(`saved:${id}`) ? '' : 'alertish'}" id="own-link" ${memory.get(`saved:${id}`) ? '' : new Safe('open')}><summary>Your own link: keep it safe</summary>
          <p>You’ll need this to change your list on another phone or computer, or if this browser forgets it. We can’t send it to you again. Don’t share it: anyone who has it can change your list.</p>
          <div class="act"><button class="btn" id="copy-own" type="button">Copy my own link</button><a class="btn quiet" id="mail-own">Email it to myself</a></div></details>
      </div>
      <div class="wrap maker-main"><div><form class="form" id="gift-form"></form></div>
      <div class="maker-list"><label class="reveal"><input type="checkbox" role="switch" id="spoil"><span>Show who’s getting what (this spoils the surprise)</span></label><ul id="gifts"></ul></div></div>
      <div class="wrap"><details class="panel" id="change"><summary>Change the name, date or look</summary>${detailsForm(view.details, 'Save changes')}</details>
        <details class="panel"><summary>Close this list</summary><p>Nobody will be able to open this list again, including you. It can’t be undone. We erase what’s in it. Scrambled copies that other people’s devices already hold may stay there, but only someone with the link could read them.</p><button class="btn quiet" id="delete" type="button">Close this list</button></details>
        ${filePanel}</div>${foot()}${status}<dialog class="dialog"></dialog>`)
    const ownUrl = location.origin + location.pathname + editLink(info.ownerKey)
    const savedOwn = () => { memory.set(`saved:${id}`, true); $('#own-link').classList.remove('alertish') }
    $('#copy-list').onclick = () => copyText(location.origin + location.pathname + link, 'Link copied. Paste it into a message to friends and family.')
    $('#copy-own').onclick = async () => { await copyText(ownUrl, 'Copied. Save it somewhere only you can see.'); savedOwn() }
    $('#mail-own').href = `mailto:?subject=${encodeURIComponent('My own gift list link (don’t share)')}&body=${encodeURIComponent(`Use this link to change my gift list:\n\n${ownUrl}\n\nDon’t forward this. Anyone who has it can change the list.\n\nIf that address ever stops working, this one opens it too:\n${COPY}${editLink(info.ownerKey)}`)}`
    $('#mail-own').onclick = savedOwn
    $('#spoil').checked = false
    $('#spoil').onchange = draw
    $('#delete').onclick = () => ask({ title: 'Close this list?', text: 'Nobody will be able to open it again, and it can’t be undone.', yes: 'Close it', run: () => doing(async () => {
      await list.deleteList()
      for (const k of ['own', 'saved', 'copy', 'unsent', 'found', 'receipts']) memory.drop(`${k}:${id}`)
      remember(id, null)
      location.hash = ''
    }) })
    wireDetails($('#details-form'), async details => { if (await act(() => list.saveDetails(details), 'Saved.')) $('#change').open = false })
  } else {
    app.innerHTML = show(html`${banner}<div id="header"></div><div class="wrap"><div class="intro"><h2 class="count" id="count"></h2><p class="hint" id="hint">Tap “I’m getting this” so no one else buys the same thing.</p></div>
      <ul class="gifts" id="gifts"></ul><p class="own-hint">Is this your list? Open it with your own link instead, so the surprise isn’t spoiled.</p>
      <section class="yours"><div><h2>Want a list of your own?</h2><p>It’s free, and nobody needs to sign up.</p></div><a class="btn quiet" href="#">Make your own list</a></section>${filePanel}</div>${foot()}${status}<dialog class="dialog"></dialog>`)
  }

  $('#save-file').onclick = () => { saveFile(id, link, view.details.title); say('Saved. Look in your downloads.') }

  function giftForm(i = null) {
    const form = $('#gift-form')
    form.innerHTML = show(html`<h2 class="wide form-title">${i ? 'Change this gift' : 'Add a gift'}</h2>
      <label class="field wide">Link (optional)<input name="url" type="url" maxlength="2000" placeholder="https://" autocomplete="off" value="${i?.url ?? ''}"><small>From any shop. Paste it here and we’ll try to fill in the name. ${withPictures} links usually get a picture too.</small></label>
      <div class="wide"><label class="field">What would you like?<input name="name" required maxlength="200" autocomplete="off" value="${i?.name ?? ''}"></label><p class="filled" role="status"></p></div>
      <div class="pictures wide" hidden><div class="picture-row"><div class="stage"></div><label><input type="checkbox" name="showPicture" checked>Show this picture</label></div><p class="filled" role="status"></p></div>
      <fieldset class="pick wide"><legend>Does it have to be this one?</legend>
        <label><input type="radio" name="exact" value="no" ${i?.exact ? '' : new Safe('checked')}>Something similar is fine${iconSimilar}</label>
        <label><input type="radio" name="exact" value="yes" ${i?.exact ? new Safe('checked') : ''}>This exact one, please${iconExact}</label></fieldset>
      <label class="field">Price (optional)<input name="price" maxlength="40" autocomplete="off" value="${i?.price ?? ''}"></label>
      <label class="field">How many<input name="quantity" type="number" min="1" max="99" required value="${i?.quantity ?? 1}"></label>
      <button class="btn wide">${i ? 'Save changes' : 'Add to list'}</button>${i && html`<button class="btn quiet wide" type="button" data-cancel>Cancel</button>`}`)
    // Fill in the name from the link, but never replace something the person typed.
    const { url, name } = form.elements, note = form.querySelector('.filled') // the first one belongs to the name
    let filled = ''

    // Gifts from some shops get their picture from the link. It can be hidden if it's the wrong one.
    const box = form.querySelector('.pictures'), stage = box.querySelector('.stage'), showIt = form.elements.showPicture, pictureNote = box.querySelector('.filled')
    const giftId = i?.id ?? crypto.randomUUID() // stays the same if a save has to be tried again
    let hide = !!i?.noPicture, picture = null, asking = null
    const answers = new Map(i?.picture ? [[i.url, { picture: i.picture }]] : []) // link -> what the shop said
    const answer = link => answers.get(link)?.picture ?? ''
    const findPicture = async () => {
      const wanted = pictureOf({ url: url.value, picture: answer(url.value) }), tip = pictureTip(url.value)
      if (!wanted) pictureNote.textContent = tip
      box.hidden = !wanted && !tip
      if (wanted === picture) return
      if (picture !== null) hide = false // a different product
      picture = wanted
      box.classList.remove('found')
      if (!wanted) return
      pictureNote.textContent = 'Looking for a picture…'
      const found = await pictureLoads(wanted, anonymous(wanted))
      if (wanted !== picture) return
      photos.set(wanted, found)
      if (found) stage.innerHTML = show(html`<img class="photo" src="${wanted}" ${withoutCookies(wanted)} alt="The picture for this gift">`)
      box.classList.toggle('found', found)
      showIt.checked = !hide
      pictureNote.textContent = found ? 'We found this picture using the link. Untick the box if it’s not right.' : 'We couldn’t find a picture for that link, so we’ll show a drawing.'
    }
    showIt.onchange = () => { hide = !showIt.checked }
    findPicture()

    const askAbout = async link => {
      box.hidden = false
      box.classList.remove('found')
      picture = '' // so whatever is found next counts as new
      pictureNote.textContent = 'Asking the shop about this…'
      const said = await askShop(link)
      if (said) answers.set(link, said)
    }
    const fill = async () => {
      const link = url.value = tidyLink(url.value)
      if (canAsk(link) && !answers.has(link)) {
        await (asking = askAbout(link))
        if (url.value !== link) return
      }
      findPicture()
      if (name.value.trim() && name.value !== filled) return
      const found = answers.get(link)?.name || nameFromLink(link)
      if (found === filled && found) return
      name.value = filled = found
      note.textContent = found ? 'We got this name using the link. Change it if it’s not right.' : isWebLink(link) ? 'We couldn’t find a name in that link, so please type one.' : ''
    }
    url.addEventListener('paste', () => setTimeout(fill))
    url.addEventListener('change', fill)
    name.addEventListener('input', () => { note.textContent = '' })
    form.onsubmit = async e => {
      e.preventDefault()
      const f = Object.fromEntries(new FormData(form))
      if (!f.name.trim()) return say('Say what you’d like first.', true)
      const gift = { id: giftId, name: f.name.trim(), url: f.url.trim(), price: f.price.trim(), quantity: Number(f.quantity), exact: f.exact === 'yes', added: i?.added ?? Date.now() / 1000, noPicture: hide }
      const save = async () => {
        await asking // the shop may still be answering
        if (!pictureUrl(gift.url)) gift.picture = answer(gift.url)
        await list.saveItem(gift)
      }
      if (await act(save, i ? 'Saved.' : 'Added.')) { giftForm(); form.elements.url.focus({ preventScroll: !!i }) }
    }
    form.querySelector('[data-cancel]')?.addEventListener('click', () => giftForm())
    if (i) { form.scrollIntoView({ block: 'start' }); form.elements.name.focus({ preventScroll: true }) }
  }

  const dialog = $('dialog')
  function ask({ title, text, yes, run }) {
    dialog.innerHTML = show(html`<form method="dialog"><h2 id="dialog-title">${title}</h2><p>${text}</p><div class="act"><button class="btn quiet" value="no">Cancel</button><button class="btn" value="yes">${yes}</button></div></form>`)
    openDialog(run)
  }
  function openDialog(run) {
    dialog.setAttribute('aria-labelledby', 'dialog-title')
    dialog.returnValue = ''
    dialog.onclose = () => { if (dialog.returnValue === 'yes') run() }
    dialog.showModal()
  }
  function askToGet(i) {
    let many = 1
    dialog.innerHTML = show(html`<form method="dialog"><div class="dialog-top"><div class="stage">${giftArt(lookOf(view.details), i, 1, photo(i))}</div><div><h2 id="dialog-title">${i.name}</h2>${facts(i)}${choiceLine(i)}</div></div>
      ${i.remaining > 1 && html`<div class="field"><span>How many are you getting?</span><div class="stepper"><button type="button" aria-label="One fewer">−</button><output aria-label="How many">1</output><button type="button" aria-label="One more">+</button></div></div>`}
      <label class="field">Your name (optional)<input name="who" maxlength="60" autocomplete="given-name" value="${memory.get('name', '')}"><small>Shown to others who have the link, so they know who’s getting it.</small></label>
      <div class="act"><button class="btn" value="yes">I’ll get it</button><button class="btn quiet" value="no" formnovalidate>Cancel</button></div></form>`)
    const step = dialog.querySelector('.stepper')
    if (step) {
      const [less, out, more] = step.children
      const set = n => { many = n; out.value = n; less.disabled = n <= 1; more.disabled = n >= i.remaining }
      less.onclick = () => set(many - 1); more.onclick = () => set(many + 1); set(1)
    }
    openDialog(() => {
      const name = dialog.querySelector('[name=who]').value.trim()
      memory.set('name', name)
      act(() => list.claim({ itemId: i.id, quantity: many, name }), () => {
        const mine = find(i.id)?.claims.find(c => c.mine)
        return mine && mine.secured === mine.quantity ? 'Saved. You’re getting this.' : 'Someone else got to this first.'
      })
    })
  }

  $('#gifts').onclick = e => {
    const b = e.target.closest('[data-act]')
    if (!b) return
    const i = find(b.dataset.id)
    if (b.dataset.act === 'keep') { memory.set('kept', [...memory.get('kept', []), b.dataset.id].slice(-200)); draw() }
    else if (!i) return
    else if (b.dataset.act === 'get') askToGet(i)
    else if (b.dataset.act === 'drop') act(() => list.withdraw(i.id), i.removed ? 'Done.' : 'Done. Someone else can get it now.')
    else if (b.dataset.act === 'edit') giftForm(i)
    else if (b.dataset.act === 'remove') ask({ title: 'Take this off your list?', text: `“${i.name}” will disappear from your list. If someone has already said they’ll get it, they’ll be told.`, yes: 'Take it off', run: () => act(() => list.removeItem(i), 'Taken off your list.') })
  }

  if (owner) giftForm()
  before = JSON.stringify(view)
  draw()
  tell({ items: [] })
  loadPhotos()
  // Someone else may pick a gift while this page is open, or while it was in the background.
  const check = () => { if (turn !== current) return stop(); if (!document.hidden && !busy) refresh() }
  const timer = setInterval(check, 20_000)
  const stop = () => { clearInterval(timer); removeEventListener('online', check); removeEventListener('news', check); document.removeEventListener('visibilitychange', check) }
  document.addEventListener('visibilitychange', check)
  addEventListener('online', check)
  addEventListener('news', check) // another device had something new
}

function messagePage(title, note, retry = false) {
  setLook('general')
  document.title = title
  app.innerHTML = show(html`${header({ title, note })}<div class="wrap start"><p class="empty">${retry ? html`<button class="btn" id="retry" type="button">Try again</button>` : html`<a href="#">Make a gift list</a>`}</p></div>${foot()}`)
  if (retry) $('#retry').onclick = () => route().then(announce)
}

/* ---------- For nerds ---------- */
async function nerdsPage(turn) {
  const page = await import('./nerds.js')
  if (turn !== current) return
  setLook('general')
  document.title = 'For nerds: how the gift list is built'
  app.innerHTML = show(html`${header({ title: 'For nerds', note: 'How this site is built, why, and what it can’t promise. You don’t need any of this to use it.' })}${page.nerds(html)}${foot()}${status}`)
  const fill = async (id, work) => {
    let rows
    try { rows = await work() } catch (err) { console.warn(err); rows = html`<div><dt>We can’t get these right now</dt><dd></dd></div>` }
    if (turn === current) $(id).innerHTML = show(rows)
  }
  fill('#numbers', async () => { const res = await fetch(`${server}/api/numbers`, { signal: AbortSignal.timeout(10_000) }); if (!res.ok) throw new Error(`numbers ${res.status}`); return page.siteNumbers(html, await res.json()) })
  fill('#here', async () => page.deviceNumbers(html, { ...await (await helping).pieces.facts(), receipts: Object.keys(memory.get('lists', {})).reduce((n, id) => n + memory.get(`receipts:${id}`, []).length, 0) }))
}

async function route() {
  const turn = ++current
  openId = null
  scrollTo(0, 0)
  if (location.hash.length < 2) return startPage()
  if (location.hash === '#nerds') return nerdsPage(turn)
  let info
  try { info = await readLink(location.hash) } catch { return messagePage('This link doesn’t open a gift list', 'Part of it may be missing. Ask for it to be sent again.') }
  try { await listPage(info, turn) } catch (err) {
    console.error(err)
    if (turn === current) messagePage('Something went wrong', 'Your list is safe. Please try again.', true)
  }
}
// Tells screen reader and keyboard users that the page has changed.
const announce = () => { const h = $('h1'); if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }) } }
addEventListener('hashchange', () => route().then(() => { announce(); sendOthers() }))
route().then(() => { help(); sendOthers() })
// Keeps the site itself on this device, so it opens without internet. See sw.js.
navigator.serviceWorker?.register('sw.js').catch(err => console.warn(err))
