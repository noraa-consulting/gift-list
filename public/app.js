import { SORTS, arrange, pickOne, pricesOf, within } from './arrange.js'
import { outage } from './away.js'
import { dayAfter, isOver, noteOf, noteTime, realDay, sees } from './covered.js'
import { MOST_CHOICES, SaveError, byId, createList, openList, without } from './store.js'
import { linkReader, tidyLink } from './linkname.js'
import { pictureLoads } from './picture.js'
import { hosting, memoryShelf, openShelf } from './pieces.js'
import { editLink, listLink, openBox, readLink, toBytes, toText } from './secret.js'
import { shops } from './shops.js'
import { artLast, choices, headerArt, icon, occasionOf, occasions, themeOf, wear, wrapped } from './themes.js'
import { generateSecretKey } from './vendor/sign.js'
import { COPY, HOST, LOOK_EVERY, PATIENCE, RELAYS, onCopy, server } from './where.js'

const links = linkReader(shops), { anonymous, askShop, canAsk, nameFromLink, pictureTip, pictureUrl } = links, pictureOf = gift => links.pictureOf(gift)

// Browsers only allow scrambling on secure pages, so move there if someone typed the address without the s.
if (!window.isSecureContext && location.protocol === 'http:') location.replace(location.href.replace('http:', 'https:'))

// Nobody may show this page inside theirs. Our own site also says so in its headers, which the copy on GitHub can't.
if (window.top !== window.self) { document.body.replaceChildren(); throw new Error('This page can’t be shown inside another one.') }

/* ---------- Safe HTML: everything put into html`` is escaped unless it is html`` itself ---------- */
class Safe { constructor(s) { this.s = s } toString() { return this.s } }
const esc = v => String(v).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`)
const show = v => v instanceof Safe ? v.s : Array.isArray(v) ? v.map(show).join('') : v === null || v === undefined || v === false ? '' : esc(v)
const html = (parts, ...values) => new Safe(parts.reduce((out, p, i) => out + show(values[i - 1]) + p))
// The only way anything gets onto the page. Browsers that know this rule (see _headers) refuse every other way, even if a mistake slips in.
const only = { createHTML: s => s, createScriptURL: s => { if (s !== 'sw.js') throw new Error('not our script'); return s } }, trusted = globalThis.trustedTypes?.createPolicy('gift-list', only) ?? only
const put = (place, content) => { place.innerHTML = trusted.createHTML(show(content)) }
const drawing = svg => new Safe(svg) // only for art.js, wrap.js and the icons below
const app = document.getElementById('app')
const $ = selector => app.querySelector(selector)

const tick = drawing('<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 8.6l3.3 3.3L13 4.8"/></svg>')
const iconSimilar = drawing('<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><rect x="2.5" y="2.5" width="10" height="10" rx="1.5"/><path d="M15 7.5h1a1.5 1.5 0 0 1 1.5 1.5v7a1.5 1.5 0 0 1-1.5 1.5H9A1.5 1.5 0 0 1 7.5 16v-1" stroke-linecap="round" stroke-dasharray="2.6 2.6"/></svg>')
const iconExact = drawing('<svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="7.6" fill="none" stroke="currentColor" stroke-width="1.6"/><circle cx="10" cy="10" r="3.8" fill="currentColor"/></svg>')
const iconAlert = drawing('<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="M12 6.5v7M12 17.2v.1"/></svg>')

/* ---------- What this device remembers ---------- */
const disk = {
  get(key, otherwise = null) { try { return JSON.parse(localStorage.getItem(`gift:${key}`)) ?? otherwise } catch { return otherwise } },
  set(key, value) { try { localStorage.setItem(`gift:${key}`, JSON.stringify(value)); return true } catch { return false } },
  drop(key) { try { localStorage.removeItem(`gift:${key}`) } catch { /* nothing to forget */ } },
}
// The same, but when the browser won't keep something, it's remembered until this page is closed. `lasts` says which it was.
const spare = new Map()
const memory = {
  get: (key, otherwise = null) => spare.has(key) ? spare.get(key) : disk.get(key, otherwise),
  set(key, value) { if (disk.set(key, value)) spare.delete(key); else spare.set(key, value) },
  drop(key) { spare.delete(key); disk.drop(key) },
  lasts: key => !spare.has(key),
}
// This device's share of the hosting (see pieces.js). It starts after the page is up, so it never slows a list down.
const helping = (async () => {
  const shelf = await openShelf(), pieces = hosting({ server, expect: HOST, shelf: shelf ?? memoryShelf(), onLie: () => { const b = $('#doubt'); if (b) b.hidden = false } })
  if (memory.get('help', true)) pieces.start()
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
  const { pieces } = await helping
  if (ev.target.checked) { pieces.start(); help() } else pieces.stop()
})
const photos = new Map() // picture address -> whether it loads
// Where one list is kept on this device: `copy` is a backup, `waiting` is changes that haven't been sent yet,
// and `found` is changes from other people's devices that our site hasn't seen. All are scrambled.
const kept = key => ({ get: () => disk.get(key, []), set: v => (v.length ? disk.set(key, v) : (disk.drop(key), true)) })
const keptHere = id => ({ copy: kept(`copy:${id}`), waiting: kept(`unsent:${id}`), found: kept(`found:${id}`), receipts: kept(`receipts:${id}`), server })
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
// A name in the middle of a sentence. The invisible marks stop a Hebrew or Arabic name from moving the words around it.
const quote = name => /[\u0590-\u08ff\ufb1d-\ufefc]/.test(name) ? `“\u2068${name}\u2069”` : `“${name}”`
const whyNot = err => {
  const why = err instanceof SaveError ? err.message : ''
  if (why === 'offline') return 'Couldn’t save that. Check your internet connection and try again.'
  if (why === 'busy') return 'Too many changes were made at once, so that wasn’t saved. Wait a minute, then try again.'
  if (why === 'changed on another device') return 'This was just changed on another phone or computer. Reload the page, then try again.'
  if (why === 'too long') return 'Those links are too long to keep together, so that wasn’t saved. Take out a choice, or use shorter links.'
  if (why === 'taken off') return 'This gift was taken off your list, so that wasn’t saved. To put it back, choose Cancel and add it again.'
  if (why === 'status 409') return 'This list is full, so that wasn’t saved.'
  return 'Something went wrong, so that wasn’t saved. Please try again.'
}
// Runs one action at a time, in the order they were chosen. `what` says what an action is, so a double click doesn't do it twice.
// Technical detail goes to the console, never onto the page.
const busy = new Set()
let queue = Promise.resolve(), trouble = false // whether a message about something that failed is still showing
function doing(what, work, done = '') {
  if (busy.has(what)) return false
  if (!busy.size) trouble = false
  busy.add(what)
  if (!trouble) say('Saving…')
  return queue = queue.then(async () => {
    try {
      await work()
      const said = typeof done === 'function' ? done() : done
      if (said === null) trouble = true // something more important was said
      else if (!trouble) say(busy.size > 1 ? 'Saving…' : said)
      return true
    } catch (err) { console.error(err); say(whyNot(err), true); trouble = true; return false } finally { busy.delete(what) }
  })
}
// Copies a link. If the browser won't, the link is shown so it can be copied by hand.
async function copyLink(link, done, box) {
  try { await navigator.clipboard.writeText(link); box.hidden = true; say(done); return true } catch {
    box.hidden = false
    const field = box.querySelector('input')
    field.value = link; field.focus(); field.select()
    say('Couldn’t copy. The link is shown now, so press and hold it to copy it yourself.', true)
    return false
  }
}
const linkBox = (id, label) => html`<label class="field link-box" id="${id}" hidden>${label}<input readonly></label>`

/* ---------- Pieces of the page ---------- */
const isWebLink = url => { try { return ['http:', 'https:'].includes(new URL(url).protocol) } catch { return false } }
const header = (d, tag = 'h1') => {
  const theme = themeOf(d), art = drawing(headerArt(theme, d.years))
  return html`<header class="head">${artLast(theme) ? '' : art}<div class="head-text">${tag === 'h1' ? html`<h1 dir="auto">${d.title || 'Gift list'}</h1>` : ''}${d.when && html`<p class="when" dir="auto">${d.when}</p>`}${d.note && html`<p class="note" dir="auto">${d.note}</p>`}</div>${artLast(theme) ? art : ''}</header>`
}
const choiceLine = i => html`<p class="choice">${i.exact ? iconExact : iconSimilar}<span>${i.choices.length ? i.exact ? 'One of these, please. Any shop is fine.' : 'One of these, or something similar.' : i.exact ? 'This exact one, please. Any shop is fine.' : isWebLink(i.url) ? 'Something similar is fine. The link is just an example.' : 'Something similar is fine.'}</span></p>`
const names = claims => html`${new Intl.ListFormat('en').formatToParts(claims.map((_, n) => String(n))).map(p => { const c = p.type === 'element' && claims[p.value]; return c ? html`<bdi>${c.name || 'Someone'}</bdi>${c.quantity > 1 && ` (${c.quantity})`}` : p.value })}`
const chosen = c => c?.choice && html`<bdi>${c.choice.name}</bdi>`
const getting = (claims, i) => claims.length ? html`${names(claims)} ${claims.length > 1 ? 'are' : 'is'} getting ${i.choices.length && claims.length === 1 && claims[0].choice ? chosen(claims[0]) : i.choices.length ? 'one' : 'this'}.` : ''
const wrapping = (theme, i, tie) => drawing(wrapped(theme, i.id, tie)) // its id never changes, so neither does its drawing
const wants = i => i.want ? html`<span class="want ${i.want > 0 ? 'most' : ''}">${i.want > 0 ? 'Really wanted' : 'Nice to have'}</span>` : ''
const facts = i => i.choices.length ? html`<p class="facts"><b>Just one of these</b>${wants(i)}</p>` : html`<p class="facts">${i.price && html`<b>${i.price}${i.quantity > 1 ? ' each' : ''}</b>`}<span>Wants ${i.quantity}</span>${wants(i)}</p>`

const withoutCookies = picture => anonymous(picture) && new Safe('crossorigin="anonymous"')
// What matters to someone who's about to buy a gift. It's kept on their device when they pick it, to notice changes later.
// For a gift that is one of several things, it's about the one they picked.
const until = h => new Intl.DateTimeFormat('en', { weekday: 'long', hour: 'numeric', minute: '2-digit' }).format(h.until * 1000)
// Others who mean to buy it, but haven't yet
const holding = (holds, i) => holds.map(h => html`<bdi>${h.name || 'Someone'}</bdi> is holding ${i.quantity > 1 ? h.secured : 'this'} until ${until(h)}. `)
const picked = i => { const c = i.claims.find(c => c.mine)?.choice ?? i; return { name: c.name, url: c.url, price: c.price, exact: i.exact, choice: c.id === i.id ? 'gone' : c.id } }
function whatChanged(was, i) {
  if (!was) return ''
  const mine = i.claims.find(c => c.mine)
  if (mine && !mine.choice) return ' The one you picked isn’t one of the choices any more.'
  if (mine) i = { ...i, ...mine.choice }
  const all = [was.name !== i.name && html`It was “<bdi>${was.name}</bdi>”.`, was.price !== i.price && (was.price ? `The price was ${was.price}.` : 'It has a price now.'), was.url !== i.url && (i.url ? 'It has a different link.' : 'Its link was removed.'), was.exact !== i.exact && (i.exact ? 'It has to be this exact one now.' : 'Something similar is fine now.')].filter(Boolean)
  return all.length ? all.map(x => html` ${x}`) : ''
}
// The picture's name is always next to it, so screen readers skip the picture itself.
const giftArt = (theme, i, tie, photo) => photo ? html`<img class="photo" src="${photo}" ${withoutCookies(photo)} alt="">` : html`<span class="parcel">${wrapping(theme, i, tie)}</span>`

function giftRow(theme, i, { owner = false, spoil = false, shopping = false, kept = [], picks = {}, photo }) {
  const mine = i.claims.find(c => c.mine), others = i.claims.filter(c => !c.mine)
  const taken = i.quantity - i.remaining, seeClaims = !owner || spoil, myHold = i.holds.find(h => h.mine), held = i.holds.filter(h => !h.mine)
  const beaten = mine && !i.removed && mine.secured < mine.quantity && !kept.includes(mine.id)
  const tie = !seeClaims || beaten ? 0 : mine || !i.remaining ? 2 : taken || i.holds.some(h => h.secured) ? 1 : 0
  const changed = mine && !beaten && !i.removed && whatChanged(picks[i.id], i)
  const still = i.quantity > 1 && i.remaining ? html`<strong>${i.remaining} of ${i.quantity} still needed.</strong>` : ''
  let state = ''
  if (i.removed) state = html`<strong>This was taken off the list</strong> after you said you’d get it. Check with them before you buy it.`
  else if (myHold) state = myHold.secured ? html`<strong>You’re holding ${i.choices.length ? chosen(myHold) || 'one' : i.quantity > 1 ? myHold.secured : 'this'} until ${until(myHold)}.</strong> After that, anyone can get it. ${getting(others, i)} ${holding(held, i)}` : html`<strong>Someone else got to this first,</strong> so please don’t buy it. ${getting(others, i)} ${holding(held, i)}`
  else if (beaten) state = getting(others, i)
  else if (mine) state = html`<strong>You’re getting ${i.choices.length ? chosen(mine) || 'one' : mine.quantity > 1 ? mine.quantity : 'this'}.</strong> ${others.length ? html`So ${others.length > 1 ? 'are' : 'is'} ${names(others)}.` : ''} ${still}`
  else if (!i.remaining) state = html`<strong>${getting(others, i)}</strong>`
  else state = others.length || held.length || still || i.ended ? html`${i.ended && i.free > 0 && html`<strong>Your hold has ended,</strong> so anyone can get this now. `}${getting(others, i)} ${holding(held, i)}${still}` : owner ? 'No one is getting this yet.' : ''
  const linked = p => isWebLink(p.url) ? html`<a href="${p.url}" target="_blank" rel="noopener noreferrer">${p.name}</a>` : p.name
  const name = i.choices.length ? i.title : linked(i)
  const choices = i.choices.length > 0 && html`<ul class="choices">${i.choices.map(c => html`<li>${photo(c) && html`<img src="${photo(c)}" ${withoutCookies(photo(c))} alt="">`}<span dir="auto">${linked(c)}</span>${c.price && html`<b>${c.price}</b>`}</li>`)}</ul>`

  let act = ''
  if (owner) act = html`<div class="act"><div><button class="text" data-act="edit" data-id="${i.id}" aria-label="Change ${i.title}">Change</button><button class="text" data-act="own" data-id="${i.id}" aria-label="I’m buying this myself: ${i.title}">I’m buying this myself</button><button class="text" data-act="remove" data-id="${i.id}" aria-label="Take off the list: ${i.title}">Take off the list</button></div></div>`
  else if (beaten) act = html`<div class="beaten"><p>${iconAlert}<span>${mine.secured ? `Only ${mine.secured} more ${mine.secured > 1 ? 'were' : 'was'} needed, and you picked ${mine.quantity}.` : 'Someone else got to this first.'} Are you still getting it?</span></p><div class="act"><button class="btn" data-act="drop" data-id="${i.id}" aria-label="No, I’m not getting ${i.title}">No, I’m not</button><button class="btn quiet" data-act="keep" data-id="${mine.id}" data-gift="${i.id}" aria-label="Yes, I still am getting ${i.title}">Yes, I still am</button></div></div>`
  else if (changed) act = html`<div class="beaten"><p>${iconAlert}<span>This was changed after you picked it.${changed} Please check it before you buy it.</span></p><div class="act"><button class="btn" data-act="checked" data-id="${i.id}" aria-label="OK, I’m still getting it: ${i.title}">OK, I’m still getting it</button><button class="btn quiet" data-act="drop" data-id="${i.id}" aria-label="I’m not getting this: ${i.title}">I’m not getting this</button></div></div>`
  else if (mine) act = html`<div class="act"><button class="btn quiet" data-act="drop" data-id="${i.id}" aria-label="${i.removed ? 'OK, I won’t get it' : 'I’m not getting this'}: ${i.title}">${i.removed ? 'OK, I won’t get it' : 'I’m not getting this'}</button></div>`
  else if (myHold || (shopping && i.ended && i.free)) act = html`<div class="act">${(myHold ? myHold.secured : i.free) > 0 && !i.removed && html`<button class="btn" data-act="bought" data-id="${i.id}" aria-label="I’ve got it: ${i.title}">I’ve got it</button>`}<button class="btn quiet" data-act="drop" data-id="${i.id}" aria-label="${i.removed || !myHold?.secured ? 'OK, I won’t get it' : 'Stop holding this'}: ${i.title}">${i.removed || !myHold?.secured ? 'OK, I won’t get it' : 'Stop holding this'}</button></div>`
  else if (i.free) act = html`<div class="act"><button class="btn" data-act="get" data-id="${i.id}" aria-label="I’m getting this: ${i.title}">I’m getting this</button></div>`

  return html`<li data-gift="${i.id}" class="item ${(mine && !beaten) || myHold?.secured ? 'is-mine' : ''}"><div class="stage">${giftArt(theme, i, tie, i.choices.length ? '' : photo(i))}${tie > 1 && html`<span class="badge">${tick}</span>`}</div>
    <div class="info"><h3 class="name" dir="auto">${name}</h3>${facts(i)}${choices}${choiceLine(i)}${seeClaims && html`${i.quantity > 1 && !beaten && !i.removed && html`<div class="pips" aria-hidden="true">${Array.from({ length: i.quantity }, (_, n) => html`<span class="pip ${n < taken ? 'on' : ''}">${n < taken ? tick : ''}</span>`)}</div>`}${state && html`<p class="state">${state}</p>`}`}${i.waiting && html`<p class="unsent">${owner || i.removed ? 'Not sent yet.' : mine ? 'Not sent yet, so someone else could still pick it first.' : 'Not sent yet, so others still see that you’re getting it.'}</p>`}</div>${act}</li>`
}

// Swaps in new content without losing the keyboard position.
function redraw(target, content) {
  const on = document.activeElement, at = target.contains(on) && on.dataset.act && { ...on.dataset }
  put(target, content)
  if (!at) return
  // Same button, or the one that replaced it, or the heading if the gift has gone.
  const next = target.querySelector(`[data-act="${at.act}"][data-id="${CSS.escape(at.id)}"]`) ?? target.querySelector(`li[data-gift="${CSS.escape(at.gift ?? at.id)}"] button`) ?? $('#count') ?? $('h1')
  if (!next.matches('button')) next.tabIndex = -1
  next.focus({ preventScroll: true })
}

// How to look through a list: its order and a price range. Someone getting a gift can also have one picked at random.
const arrangeBar = owner => html`<section class="arrange" id="arrange" aria-label="Sort and filter" hidden>
  <label class="field">Sort by<select id="sort">${SORTS.map(([value, label]) => html`<option value="${value}">${label}</option>`)}</select></label>
  <label class="field price">Lowest price<input id="from" type="number" min="0" step="any" inputmode="decimal" autocomplete="off"></label>
  <label class="field price">Highest price<input id="to" type="number" min="0" step="any" inputmode="decimal" autocomplete="off"></label>
  ${!owner && html`<button class="btn quiet" id="surprise" type="button">I’m not sure what to get</button>`}
  <p id="left-out" role="status"></p></section>`
const wantedRange = () => { const read = id => { const v = $(id)?.value.trim(); return v ? Number(v) : null }; return { sort: $('#sort')?.value, from: read('#from'), to: read('#to') } }

/* ---------- Title, date and look: used for new lists and for changes ---------- */
const lookCard = (name, value, label, theme, on) => html`<label><input type="radio" name="${name}" value="${value}" ${on ? new Safe('checked') : ''}>${drawing(icon(theme))}<span>${label}</span><i class="chosen">${tick}</i></label>`
const detailsForm = (d, button, cancel) => html`<form class="form" id="details-form">
  <label class="field wide half">What’s the list for?<input name="title" dir="auto" required maxlength="80" autocomplete="off" value="${d.title ?? ''}" placeholder="Theo is turning seven"></label>
  <label class="field wide half">Date (optional)<input name="when" dir="auto" maxlength="80" autocomplete="off" value="${d.when ?? ''}" placeholder="Party on Saturday 13 March"></label>
  <fieldset class="pick-look wide"><legend class="field">Pick a look</legend><div class="looks">${occasions.map(o => lookCard('look', o.id, o.label, themeOf({ look: o.id }), o.id === occasionOf(d).id))}</div></fieldset>
  <fieldset class="pick-look wide" data-themes hidden><legend class="field">Pick a style</legend><div class="looks"></div></fieldset>
  <label class="field wide" data-years hidden><span></span><input name="years" type="number" min="1" max="120" value="${d.years ?? ''}"></label>
  <label class="field wide">A short note (optional)<textarea name="note" dir="auto" maxlength="300">${d.note ?? ''}</textarea></label>
  <div class="act wide"><button class="btn">${button}</button>${cancel && html`<button class="btn quiet" type="button" data-cancel>Cancel</button>`}</div></form>`
function wireDetails(form, save, d = {}) {
  const years = form.querySelector('[data-years]'), styles = form.querySelector('[data-themes]')
  let shown
  // Shows what belongs to the look that's chosen. `theme` is the style to choose, if it isn't the list's own.
  // While the number is hidden it's switched off too, or one that's out of range would stop the form without a word.
  const update = theme => {
    const look = form.elements.look.value, label = occasionOf({ look }).years
    years.hidden = form.elements.years.disabled = !label; years.firstElementChild.textContent = label ?? ''
    if (look === shown && !theme) return
    shown = look
    const mine = look === occasionOf(d).id ? d.theme : '', all = choices(look, mine), now = themeOf({ look, theme: theme || mine }).id
    styles.hidden = all.length < 2 // most occasions have one, and then there's nothing to pick
    put(styles.lastElementChild, all.map(t => lookCard('theme', t.id, t.name, t, t.id === now)))
  }
  form.addEventListener('change', () => update()); update()
  const read = () => { const f = Object.fromEntries(new FormData(form)); return { title: f.title.trim(), look: f.look, theme: f.theme, when: f.when.trim(), note: f.note.trim(), years: f.years ? Number(f.years) : null } }
  form.onsubmit = e => { e.preventDefault(); if (read().title) save(read); else say('Give your list a name first.', true) }
  // Brings in changes made on another device. Whatever the person changed here stays, unless `all`.
  const given = d => ({ title: d.title ?? '', look: occasionOf(d).id, when: d.when ?? '', note: d.note ?? '', years: String(d.years ?? '') })
  return (was, now, all = false) => {
    const [before, after] = [given(was), given(now)], chosen = form.elements.theme.value, theme = all || chosen === themeOf(was).id ? themeOf(now).id : chosen
    d = now
    for (const [k, v] of Object.entries(after)) { const field = form.elements[k]; if (field.value !== v && (all || field.value === before[k])) field.value = v }
    update(form.elements.look.value !== shown || theme !== chosen ? theme : '')
  }
}

/* ---------- For AI assistants in the browser: see agent.js ---------- */
let helpers = new AbortController()
function offerTools(kind, page) {
  if (!document.modelContext && !navigator.modelContext) return
  const { signal } = helpers
  import('./agent.js').then(a => signal.aborted || a.offer(a[kind]({ occasions: occasions.map(o => o.id), ...page }), signal)).catch(err => console.warn(err))
}
// Waits its turn, then does what a button would. Whatever the page tells the person, the assistant hears too.
async function forAssistant(work) {
  for (let n = 0; busy.size; n++) { if (n > 100) throw new Error('The page is busy. Try again in a moment.'); await new Promise(r => setTimeout(r, 100)) }
  const ok = await work(), said = $('.status')?.textContent ?? ''
  if (!ok) throw new Error(said || 'That didn’t work.')
  return { result: said }
}

/* ---------- The foot of every page. The rest of the explaining is in how-it-works.html ---------- */
const foot = () => html`<section class="wrap about" aria-label="About this site"><p id="helping" role="status" ${gone.helping ? '' : new Safe('hidden')}>Our site can’t be reached right now. While this page is open, your device is helping others get their lists back. They meet through services run by others, who can see your internet address but no lists.</p>
  <div class="about-parts"><div><h2>Lists here are private</h2><p>We can’t read them. They’re scrambled on your device before they’re saved, and only people with the link can open them.</p><a class="aside" href="how-it-works#private">Who can see what</a></div>
    <div><h2>Visitors help keep them safe</h2><p id="help-about">Each visitor’s device can keep a few small, scrambled pieces of the lists made here. If we ever lose something, they’re used to put it back. Your device can’t read them, and they take up to 5 MB of space.</p>
      <label class="reveal"><input type="checkbox" role="switch" id="help" aria-describedby="help-about" ${memory.get('help', true) ? new Safe('checked') : ''}><span>Let this device keep pieces</span></label></div></div></section>
  <footer class="wrap foot"><p>Gift list, by <b>Noraa Consulting</b></p><p class="foot-links"><a href="#">Make a gift list</a><a href="how-it-works">How it works</a><a href="nerds">For nerds: how it’s built</a></p></footer>`

/* ---------- Start page ---------- */
const openSaved = html`<label class="btn quiet pick-file">Open a saved copy<input type="file" class="open-file" accept=".giftlist,application/json"></label>`
const myLists = () => Object.entries(memory.get('lists', {})).reverse().map(([id, l]) => html`<li><a href="${l.link}" dir="auto">${l.title || 'Gift list'}<span dir="ltr">${l.own ? 'You made this' : 'Shared with you'}${l.check ? '. Something changed: please check it' : disk.get(`unsent:${id}`) ? '. Has changes that aren’t sent yet' : ''}</span></a></li>`)
const toShopFor = () => Object.entries(memory.get('lists', {})).filter(([id, l]) => !l.own && !memory.get(`own:${id}`) && memory.get(`me:${id}`))
function startPage() {
  wear(themeOf())
  document.title = 'Make a free gift list or wish list to share, no sign-up' // the same as in index.html
  const mine = myLists()
  put(app, html`${header({ title: 'Make a gift list', note: 'Make a wish list for a birthday, Christmas, a wedding or anything else, with things from any shop. Then send one link to friends and family, so no one buys the same thing twice. It’s free, and nobody needs to sign up.' })}
    <div class="wrap start">
    ${mine.length ? html`<section><h2>Your lists on this device</h2><ul class="mine-lists">${mine}</ul>${toShopFor().length > 0 && html`<p><a class="btn quiet" href="#shopping">Your shopping list</a></p>`}</section><h2>Make a new list</h2>` : ''}
    ${detailsForm({}, 'Make my list')}
    <section class="part" id="have"><div><h2>Already have a list?</h2><p>${onCopy ? 'This is the second address, for when the main one can’t be reached. Paste any gift list link to open it here.' : 'Paste its link to open it.'}</p></div>
      <form class="form" id="link-form"><label class="field wide">Your link<input name="link" required autocomplete="off" placeholder="https://"></label><button class="btn wide">Open the list</button></form>
      ${navigator.mediaDevices?.getUserMedia && html`<p>Is the link a QR code? Scan it with your camera.</p><div class="act"><button class="btn quiet" id="scan" type="button">Scan a QR code</button></div>`}
      <p>Or open a copy that was saved as a file.</p><div class="act">${openSaved}</div></section></div>${foot()}${status}<dialog class="dialog"></dialog>`)
  if ($('#scan')) $('#scan').onclick = scanCode
  $('#link-form').onsubmit = async e => {
    e.preventDefault()
    const text = e.target.elements.link.value.trim(), hash = text.slice(text.indexOf('#'))
    try { await readLink(hash); location.hash = hash } catch { say('That link doesn’t open a gift list. Part of it may be missing.', true) }
  }
  const make = async details => {
    const made = await createList(details, keptHere)
    memory.set(`own:${made.info.listId}`, toText(made.ownerKey))
    remember(made.info.listId, { title: details.title, link: made.link, own: true })
    return made.link
  }
  wireDetails($('#details-form'), read => doing('make', async () => { location.hash = await make(read()) }))
  offerTools('startTools', { async make(details) {
    let link
    await forAssistant(() => doing('make', async () => { link = await make(details) }))
    setTimeout(() => { location.hash = link }) // after the assistant has its answer
    return shareAt(themeOf(details)) + link
  } })
}

// Only the part after the # is used, and only if it opens a gift list. So a code can never lead to another site.
async function scanCode() {
  const dialog = $('dialog')
  put(dialog, html`<form method="dialog"><div><h2 id="dialog-title">Scan a QR code</h2><p>Point your camera at the code of a gift list. The pictures stay on this device.</p></div><video class="camera" playsinline muted aria-label="What your camera sees"></video>
    <p id="scan-says" role="status">Starting the camera. Your browser may ask if that’s OK.</p><div class="act"><button class="btn quiet" value="no">Cancel</button></div></form>`)
  const says = words => { const p = $('#scan-says'); if (p) p.textContent = words }, open = () => dialog.isConnected && dialog.open
  let stop
  dialog.setAttribute('aria-labelledby', 'dialog-title')
  dialog.onclose = () => stop?.()
  dialog.showModal()
  try {
    const { scan } = await import('./scan.js')
    let checking = false
    stop = await scan(dialog.querySelector('video'), text => {
      const hash = text.includes('#') ? text.slice(text.indexOf('#')) : ''
      if (checking || !open()) return false
      checking = true
      readLink(hash).then(() => { if (open()) { dialog.close(); location.hash = hash } }, () => { checking = false; says('That code isn’t for a gift list. Try another one.') })
      return false // closing the box switches the camera off
    }, open)
    if (open()) says('Looking for a code…')
    else stop()
  } catch (err) {
    console.warn(err)
    says(err.name === 'NotAllowedError' ? 'This page isn’t allowed to use the camera. You can change that in your browser’s settings, or paste the link instead.'
      : err.name === 'NotFoundError' ? 'We couldn’t find a camera on this device. Paste the link instead.' : 'The camera didn’t start. Another app may be using it. You can try again, or paste the link instead.')
  }
}

/* ---------- A list as a file ---------- */
const filePart = html`<section class="part" id="file"><div><h2>Keep a copy of this list</h2><p>It’s a file, for if our site ever goes away. You can open it on another device, or send it to someone who has no other way to get the list. Anyone who has the file can read the list, just like the link.</p></div>
  <div class="act"><button class="btn quiet" id="save-file" type="button">Save a copy</button>${openSaved}</div></section>`
function saveFile(id, link, title) {
  const { copy, waiting, found } = keptHere(id)
  const file = new Blob([JSON.stringify({ type: 'gift-list', version: 1, link, ordered: copy.get(), loose: [...found.get(), ...waiting.get()] })], { type: 'application/json' })
  download(file, title, 'giftlist')
}
function download(file, title, ending) {
  const a = document.createElement('a')
  a.href = URL.createObjectURL(file)
  a.download = `${(title || 'Gift list').replace(/[^\p{L}\p{N} -]/gu, '').trim().slice(0, 90) || 'Gift list'}.${ending}`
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
    if (kept.copy.get().length) kept.found.set(byId([...kept.found.get(), ...ordered, ...loose]))
    else { kept.copy.set(ordered); kept.found.set(loose) }
    remember(info.listId, { link: clean })
    if (location.hash === clean) route().then(announce)
    else location.hash = clean
  } catch (err) { console.warn(err); say('That file isn’t a saved gift list, or it’s damaged.', true) }
}
document.addEventListener('change', ev => { if (ev.target.matches('.open-file') && ev.target.files[0]) { openFile(ev.target.files[0]); ev.target.value = '' } })

// A closed list. The list itself has already cleared what keptHere() holds.
function forgetList(id) { for (const k of ['own', 'me', 'saved', 'picked', 'note']) memory.drop(`${k}:${id}`); remember(id, null) }

/* ---------- Changes made without internet ---------- */
// Other people's devices. `away` means our site can't be reached, so it's time to look for them elsewhere.
const visitors = pieces => ({
  async ask(id, away, box) {
    const near = (await pieces.ask(id)).map(box.uncover).filter(Boolean)
    if (!away) return { ordered: near, loose: [] }
    const { copy, waiting } = keptHere(id), wait = !near.length && !copy.get().length && !waiting.get().length // nothing to show meanwhile
    const far = await gone.ask(id, wait, { box, host: pieces.host })
    return { ordered: [...near, ...without(far.ordered, near)], loose: far.loose }
  },
  check(answer, receipts) { gone.seen(true); return pieces.check(answer, receipts) },
})
const gone = outage({
  relays: RELAYS, patience: PATIENCE,
  lists: () => [...new Set([...Object.keys(memory.get('lists', {})), ...(memory.get('help', true) ? held?.lists() ?? [] : [])])],
  async get(id) {
    const link = memory.get('lists', {})[id]?.link, { copy, found, waiting } = keptHere(id)
    return {
      parts: memory.get('help', true) ? await held?.partsOf(id) : [],
      backup: link && await (await openBox(await readLink(link))).share({ ordered: copy.get(), loose: [...found.get(), ...waiting.get()] }),
    }
  },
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
const lost = i => i.claims.some(c => c.mine && c.secured < c.quantity) || i.holds.some(h => h.mine && !h.secured)
let openId = null, sending = false, again = false, retry
// The open list sends its own changes. This sends the ones for every other list on this device.
async function sendOthers() {
  if (sending) { again = true; return } // the connection may have come back since this try began
  sending = true; again = false
  clearTimeout(retry)
  try {
    for (const [id, l] of Object.entries(memory.get('lists', {}))) {
      const mine = disk.get(`unsent:${id}`)
      if (!mine || id === openId) continue
      try {
        const me = memory.get(`me:${id}`)
        const list = await openList(await readLink(l.link), { guestKey: me && toBytes(me), others: visitors((await helping).pieces), ...keptHere(id) })
        const was = new Set(mine.map(e => e.id)), now = await list.load()
        if (now.state === 'deleted' || now.replaced || now.refused || now.items.some(i => lost(i) && [...i.claims, ...i.holds].some(c => c.mine && was.has(c.id)))) remember(id, { check: true })
      } catch (err) { console.warn(err) }
    }
  } finally { sending = false }
  if (again) return sendOthers()
  // A connection that's just back doesn't always work yet.
  if (navigator.onLine && Object.keys(memory.get('lists', {})).some(id => id !== openId && disk.get(`unsent:${id}`))) retry = setTimeout(sendOthers, 30_000)
  const shown = $('.mine-lists')
  if (shown && !shown.contains(document.activeElement)) put(shown, myLists())
}
addEventListener('online', sendOthers)

/* ---------- Notes that gifts are covered, for whoever made the list: see covered.js ---------- */
// The choices are kept on this device: how often, and whether to show a notification. So is what the newest note said, because a note that
// changed during the day would show when somebody visited.
const noteFor = id => ({ often: '', tell: false, said: {}, told: 0, ...memory.get(`note:${id}`, {}) })
const setNote = (id, change) => memory.set(`note:${id}`, { ...noteFor(id), ...change })
function newestNote(id, view) {
  const { often, said } = noteFor(id), at = often && noteTime(often)
  if (often && said[often]?.at !== at && view.state === 'ok') setNote(id, { said: { ...said, [often]: { at, text: noteOf(view.items, at) } } })
  return noteFor(id).said[often]
}
const canNotify = 'Notification' in window && 'serviceWorker' in navigator
const mayNotify = () => canNotify && Notification.permission === 'granted'
const askToNotify = async () => { try { return mayNotify() || await Notification.requestPermission() === 'granted' } catch { return false } }
// Shows notes that are due as notifications. Our server has no part in this: it would have to know which list is whose. So it only
// works while the site is open, if only in a tab behind others. They come at every set time, whether or not anything was just bought.
let noting = false
async function sendNotes() {
  if (noting || !mayNotify()) return
  noting = true
  try {
    for (const [id, l] of Object.entries(memory.get('lists', {}))) {
      const own = memory.get(`own:${id}`), { often, tell, told } = noteFor(id)
      if (!own || !often || !tell || told === noteTime(often) || (id === openId && !document.hidden)) continue // the open page shows it itself
      try {
        const view = await (await openList(await readLink(editLink(toBytes(own))), { others: visitors((await helping).pieces), ...keptHere(id) })).load()
        if (view.state !== 'ok') continue // tried again in a few minutes
        const note = newestNote(id, view)
        if (noteFor(id).told === note?.at) continue // another tab was quicker
        setNote(id, { told: note?.at })
        if (!note?.text || sees(view.details)) continue
        await (await navigator.serviceWorker.getRegistration())?.showNotification(view.details.title || 'Gift list', { body: note.text, tag: `note-${id}`, icon: 'previews/icon.png', data: { url: new URL(l.link, home()).href } })
      } catch (err) { console.warn(err) }
    }
  } finally { noting = false }
}
setInterval(sendNotes, 5 * 60_000)

const choose = (name, value, label) => html`<label><input type="radio" name="${name}" value="${value}">${label}</label>`
const knowing = html`<section class="knowing" aria-labelledby="knowing-title"><h2 class="form-title" id="knowing-title">Surprises</h2><p id="knowing-now" role="status"></p>
  <details class="panel"><summary>Choose what we tell you</summary><form class="form" id="knowing-form">
    <fieldset class="pick wide"><legend>Before the event</legend>${choose('show', 'no', 'Keep it a surprise')}${choose('show', 'yes', 'Show me what’s bought')}</fieldset>
    <label class="field wide">Day of the event (optional)<input type="date" name="day"><small>From the day after, you’ll see who got what, whichever you chose above.</small></label>
    <fieldset class="pick wide"><legend>Tell me how many gifts are covered</legend>${choose('often', '', 'Don’t tell me')}${choose('often', 'day', 'Every day')}${choose('often', 'week', 'Every week')}<small>We never say which gifts, or who’s getting them. We leave out anything from the same day, so you can’t tell who just visited.</small></fieldset>
    ${canNotify && html`<div class="wide"><label class="reveal"><input type="checkbox" role="switch" name="tell" aria-describedby="tell-about"><span>Also send me a notification on this device</span></label><p id="tell-about">Only while this site is open in your browser. It can be in a tab behind others.</p></div>`}
    <button class="btn wide">Save</button></form></details></section>`

// Gifts show a drawing until their picture is known to load. Each is tried once per visit.
const photo = i => !i.noPicture && photos.get(pictureOf(i)) ? pictureOf(i) : ''
function photoLoader(draw) {
  let soon
  return items => {
    for (const url of new Set(items.flatMap(i => i.choices.length ? i.choices : i).filter(i => !i.noPicture).map(pictureOf))) {
      if (!url || photos.has(url)) continue
      photos.set(url, false)
      pictureLoads(url, anonymous(url)).then(ok => { if (ok) { photos.set(url, true); clearTimeout(soon); soon = setTimeout(draw, 60) } })
    }
  }
}

/* ---------- Shopping: everything this person is holding, from every list on this device ---------- */
// It's put together here, from lists this device already has the links to. Nothing about it is sent anywhere.
async function shoppingPage(turn) {
  wear(themeOf())
  document.title = 'Your shopping list'
  put(app, html`${header({ title: 'Your shopping list', note: 'Gifts you’re holding, from every list you’ve opened on this device.' })}<div class="wrap"><div class="intro"><h2 class="count" id="count">Looking through your lists…</h2><p class="hint" id="missed" role="status" hidden></p></div><div id="holding"></div>
    <section class="part"><div><h2>Hold more gifts</h2><p>Open a list, choose “I’m getting this”, then “Hold it for 3 days”.</p></div><a class="btn quiet" href="#">See your lists</a></section></div>${foot()}${status}`)
  const { pieces } = await helping, others = visitors(pieces)
  const bought = new Set() // stays in view until they leave, in case it was a slip
  const lists = await Promise.all(toShopFor().map(async ([id, l]) => {
    try { return { id, l, list: await openList(await readLink(l.link), { guestKey: toBytes(memory.get(`me:${id}`)), others, ...keptHere(id) }), view: null } } catch (err) { console.warn(err); return { id, l, view: null } }
  }))
  const ends = i => i.holds.find(h => h.mine)?.until ?? 0
  const shown = s => (s.view?.items ?? []).filter(i => i.holds.some(h => h.mine) || (i.ended && i.free > 0) || (bought.has(i.id) && i.claims.some(c => c.mine))).sort((a, b) => ends(a) - ends(b))
  let before = ''
  const draw = () => {
    if (turn !== current) return
    const full = lists.map(s => [s, shown(s)]).filter(([, items]) => items.length), left = full.flatMap(([, items]) => items).filter(i => i.holds.some(h => h.mine && h.secured) && !i.removed).length
    const count = left ? `${left} ${left > 1 ? 'gifts' : 'gift'} to buy` : 'You’re not holding anything right now', missed = lists.filter(s => !s.view).map(s => s.l.title || 'Gift list')
    if ($('#count').textContent !== count) $('#count').textContent = count
    const words = missed.length ? `We couldn’t open ${new Intl.ListFormat('en').format(missed.map(quote))} right now, so anything you’re holding there isn’t shown.` : ''
    $('#missed').hidden = !words; if ($('#missed').textContent !== words) $('#missed').textContent = words
    redraw($('#holding'), full.map(([s, items]) => html`<section class="shop-for" data-list="${s.id}"><h2><a href="${s.l.link}" dir="auto">${s.view.details.title || 'Gift list'}</a></h2><ul class="gifts">${items.map(i => giftRow(themeOf(), i, { shopping: true, kept: memory.get('kept', []), photo }))}</ul></section>`))
  }
  const loadPhotos = photoLoader(draw)
  async function look(s) {
    if (!s.list) return
    const next = await s.list.load()
    if (next.state === 'deleted') { forgetList(s.id); lists.splice(lists.indexOf(s), 1) } else if (next.details) s.view = next
  }
  async function refresh() {
    await Promise.all([...lists].map(s => look(s).catch(err => console.warn(err))))
    if (turn !== current) return
    const now = JSON.stringify(lists.map(s => s.view))
    if (now !== before) { before = now; draw(); loadPhotos(lists.flatMap(shown)) }
  }
  const act = (s, i, what, work, done) => doing(`${s.id} ${what} ${i.id}`, async () => { await work(); await look(s); draw() }, () => s.view.waiting ? 'Saved on this device. We’ll send it when you’re online.' : done())
  const gotIt = (s, i) => {
    const h = i.holds.find(h => h.mine) ?? i.ended
    if (!h) return
    bought.add(i.id)
    return act(s, i, 'bought', () => s.list.claim({ itemId: i.id, quantity: h.secured ?? Math.min(h.quantity, i.free), name: h.name, choice: i.choices.length ? h.choice?.id : undefined }), () => s.view.items.find(x => x.id === i.id)?.claims.find(c => c.mine)?.secured ? 'Saved. You’re getting this.' : 'Someone else got to this first.')
  }
  const letGo = (s, i) => act(s, i, 'drop', () => s.list.withdraw(i.id), () => 'Done. Someone else can get it now.')
  $('#holding').onclick = e => {
    const b = e.target.closest('[data-act]'), s = b && lists.find(s => s.id === b.closest('[data-list]').dataset.list)
    if (!s) return
    if (b.dataset.act === 'keep') { memory.set('kept', [...memory.get('kept', []), b.dataset.id].slice(-200)); return draw() }
    const i = s.view.items.find(i => i.id === b.dataset.id)
    if (!i) return
    if (b.dataset.act === 'bought') gotIt(s, i)
    else if (b.dataset.act === 'drop') letGo(s, i)
  }
  await refresh()
  if (turn !== current) return
  draw()
  const same = async work => { if (turn !== current) throw new Error('The shopping list isn’t open any more.'); return forAssistant(work) }
  offerTools('shopperTools', {
    lists: () => lists.map(s => ({ list_id: s.id, title: s.view?.details.title || 'Gift list', date: s.view?.details.when, offline: s.view?.state === 'offline', items: shown(s) })).filter(s => s.items.length),
    missed: () => lists.filter(s => !s.view).map(s => s.l.title || 'Gift list'),
    bought: (id, i) => same(() => gotIt(lists.find(s => s.id === id), i)), drop: (id, i) => same(() => letGo(lists.find(s => s.id === id), i)),
  })
  const check = () => { if (turn !== current) return stop(); if (!document.hidden && !busy.size) refresh() }
  const timer = setInterval(check, 60_000) // every list is asked, so less often than a single one
  const stop = () => { clearInterval(timer); for (const e of ['online', 'news']) removeEventListener(e, check); document.removeEventListener('visibilitychange', check) }
  for (const e of ['online', 'news']) addEventListener(e, check)
  document.addEventListener('visibilitychange', check)
}

/* ---------- A list ---------- */
const home = () => new URL('.', location.href).href // the copy on GitHub lives in a folder
// Each theme has its own address, so chat apps can show its picture. The part after the # is what opens the list, and works at any of them.
const shareAt = theme => home() + (theme.id === 'general' ? '' : theme.id)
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
    guestKey = toBytes(memory.get(`me:${id}`))
  }
  try { caches.delete(`gift-pictures-${id}`).catch(() => {}) } catch { /* nothing kept */ } // an early version kept pictures here
  openId = id
  const { pieces } = await helping
  const list = await openList(info, { guestKey, others: visitors(pieces), ...keptHere(id) })

  put(app, html`<p class="empty wrap">Opening the list…</p>${status}`)
  let view = await list.load(), before = '', loads = 0
  if (turn !== current) return
  if (view.state === 'missing' || view.state === 'deleted') {
    if (view.state === 'deleted') forgetList(id)
    else remember(id, null)
    return messagePage(view.state === 'deleted' ? 'This list has been closed' : 'This list can’t be found', view.state === 'deleted' ? 'The person who made it closed it.' : 'The link may be incomplete. Ask for it to be sent again.')
  }
  if (view.state === 'offline' && !view.items.length && !view.details) return messagePage('Can’t open the list right now', 'Check your internet connection, then try again.', true)

  const find = itemId => view.items.find(i => i.id === itemId)
  const spoil = () => owner && sees(view.details)
  const picks = () => memory.get(`picked:${id}`, {}), notePick = (i, on = true) => { const { [i.id]: _, ...rest } = picks(); memory.set(`picked:${id}`, on ? { ...rest, [i.id]: picked(i) } : rest) }
  let renew = () => {}, formHas = view.details // the form for the list's name, and the details it was last given
  function draw() {
    const d = view.details, theme = themeOf(d)
    wear(theme)
    // So a link copied from the top of the browser gets the right preview too.
    if (location.href.split('#')[0] !== shareAt(theme)) history.replaceState(null, '', shareAt(theme) + location.hash)
    document.title = d.title || 'Gift list'
    remember(id, { title: d.title, link, own: owner, check: false })
    const away = view.state === 'offline', n = view.waiting
    $('#banner').hidden = !away && !n
    const meeting = away && gone.meeting && navigator.onLine
    const text = meeting ? `Our site can’t be reached, so your device is getting this list from other people’s devices. They meet through services run by others, who can see your internet address but not your list.${n ? ` ${n === 1 ? 'One change you made is' : `${n} changes you made are`} shared the same way while this page is open.` : ''}`
      : !n ? 'We can’t connect right now, so this may be out of date.'
      : view.busy ? `Too many changes were made at once, so ${n === 1 ? 'one change is' : `${n} changes are`} still waiting on this device. We’ll send ${n === 1 ? 'it' : 'them'} in a minute if you keep this page open.`
      : `${away ? 'We can’t connect right now. ' : ''}${n === 1 ? 'One change is' : `${n} changes are`} saved on this device, but not sent yet. We’ll send ${n === 1 ? 'it' : 'them'} when you’re online and this site is open.${view.onlyHere ? ' Until then, nobody else can open this list.' : ''}`
    if ($('#banner').textContent !== text) $('#banner').textContent = text // the same words aren't read out twice
    $('#doubt').hidden = view.honest !== false && !pieces.lied
    const noted = owner ? {} : picks()
    if (owner) { $('#title').textContent = d.title || 'Gift list'; renew(formHas, d); formHas = d; drawKnowing() }
    else {
      for (const i of view.items) if (!noted[i.id] && i.claims.some(c => c.mine)) { notePick(i); noted[i.id] = picked(i) } // picked before this was kept
      redraw($('#header'), header(d))
      const open = view.items.filter(i => i.remaining && !i.removed).length, all = view.items.filter(i => !i.removed).length
      $('#count').textContent = !all ? 'Nothing on this list yet' : open ? all === 1 ? '1 gift still needed' : `${open} of ${all} gifts still needed` : 'Every gift has been picked'
      $('#to-shopping').hidden = !view.items.some(i => i.holds.some(h => h.mine))
      $('#hint').hidden = !view.items.some(i => i.free && !i.removed)
    }
    drawGifts()
  }
  // The gifts themselves, in the order and price range asked for. On its own, this is all that typing a price has to redo.
  function drawGifts() {
    const theme = themeOf(view.details), noted = owner ? {} : picks(), kept = memory.get('kept', [])
    const how = wantedRange(), shown = arrange(view.items, how), hidden = view.items.length - shown.length
    $('#arrange').hidden = view.items.length < 2 && how.from === null && how.to === null
    const unpriced = hidden ? view.items.filter(i => !pricesOf(i).length).length : 0
    const left = view.items.length && !shown.length ? 'No gifts in that price range.' : !hidden ? '' : `${hidden === 1 ? '1 gift is' : `${hidden} gifts are`} hidden by the price range${unpriced ? `, including ${unpriced} without a price` : ''}.`
    if ($('#left-out').textContent !== left) $('#left-out').textContent = left
    redraw($('#gifts'), shown.length ? shown.map(i => giftRow(theme, i, { owner, spoil: spoil(), kept, picks: noted, photo })) : !view.items.length && owner ? html`<li class="empty">Nothing here yet. Add your first gift.</li>` : '')
  }
  // What the maker has chosen to know, and the newest note about how many gifts are covered.
  let knowingTyped = false
  const longDay = (d, more) => new Intl.DateTimeFormat('en', { day: 'numeric', month: 'long', ...more }).format(d)
  function drawKnowing() {
    const { show, day } = view.details, { often, tell } = noteFor(id), note = newestNote(id, view), form = $('#knowing-form')
    const first = spoil() ? isOver(day) ? 'The event is over, so you can see who got what.' : 'You can see what’s been bought.' : `We’re keeping what’s been bought a surprise${day ? ` until ${longDay(dayAfter(day), { year: 'numeric' })}` : ''}.`
    const then = spoil() || !often ? '' : view.items.length === 1 ? ' With only one gift on your list, saying more would give it away.' : !note ? '' : note.text ? ` ${note.text} That’s up to the end of ${longDay(new Date((note.at - 1) * 1000), { weekday: 'long' })}.` : ' There’s nothing to tell you yet.'
    if ($('#knowing-now').textContent !== first + then) $('#knowing-now').textContent = first + then
    if (note && !document.hidden) setNote(id, { told: note.at }) // it's on the page, so it needs no notification
    if (knowingTyped) return
    form.elements.show.value = show ? 'yes' : 'no'; form.elements.day.value = day; form.elements.often.value = often
    if (canNotify) form.elements.tell.checked = tell && mayNotify()
  }
  function wireKnowing() {
    const form = $('#knowing-form')
    form.oninput = () => { knowingTyped = true }
    form.onsubmit = async e => {
      e.preventDefault()
      const f = Object.fromEntries(new FormData(form)), next = { show: f.show === 'yes', day: realDay(f.day) }, tell = !!f.tell
      if (tell && !f.often) return say('To get a notification, choose every day or every week first.', true)
      const allowed = !tell || await askToNotify()
      if (turn !== current) return
      const save = () => act('knowing', async () => {
        setNote(id, { often: f.often, tell: tell && allowed })
        knowingTyped = false
        if (next.show !== view.details.show || next.day !== view.details.day) { await refresh(); await list.saveDetails({ ...view.details, ...next }) }
      }, allowed ? 'Saved.' : 'Saved, but your browser is blocking notifications from this site. You can allow them in its settings.')
      if (!sees(next) || spoil()) return save()
      ask({ title: 'Show what’s been bought?', text: `${next.show ? '' : 'That day has passed. '}You’ll see which gifts are taken and who’s getting them, so it won’t be a surprise any more.`, yes: 'Show me', run: save, no: () => { knowingTyped = false; drawKnowing() } })
    }
  }
  const unfilter = () => { if ($('#from').value || $('#to').value) { $('#from').value = $('#to').value = ''; drawGifts() } }
  const looksLike = () => JSON.stringify([view, gone.meeting, spoil()]) // drawn again only when this changes
  async function refresh() {
    const n = ++loads, next = await list.load()
    if (turn !== current || n !== loads) return
    if (next.state === 'deleted' || next.state === 'missing') return route()
    if (next.state === 'offline' && !next.details) return
    const was = view
    view = next
    const now = looksLike()
    if (now !== before) { before = now; draw() } else if (owner) drawKnowing() // a new note may be due
    loadPhotos(view.items)
    tell(was)
  }
  let bad = false // whether tell() said something that shouldn't be covered up by “Saved.”
  // Says what became of changes that had been waiting.
  function tell(was) {
    const beaten = view.items.find(i => !i.waiting && lost(i) && was.items.find(w => w.id === i.id)?.waiting), before = owner ? {} : picks()
    const changed = !owner && view.items.find(i => { const w = was.items.find(w => w.id === i.id); return w && !i.removed && i.claims.some(c => c.mine) && whatChanged(before[i.id], i) && JSON.stringify(picked(w)) !== JSON.stringify(picked(i)) })
    bad = !!(view.refused || beaten || view.replaced)
    if (view.refused) say('This list is full, so some of your changes couldn’t be saved.', true)
    else if (beaten) say(beaten.claims.find(c => c.mine)?.secured ? `Fewer of ${quote(beaten.title)} were needed than you picked. Please check it.` : `Someone else got to ${quote(beaten.title)} before your choice was sent.`, true)
    else if (changed) { bad = true; say(`${quote(changed.title)} was changed after you picked it. Check it before you buy it.`, true) }
    else if (view.replaced) say('One of your changes wasn’t used, because a newer one was made on another phone or computer.', true)
    else if (was.waiting && !view.waiting) say('Your changes have been sent.')
  }
  const loadPhotos = photoLoader(() => { if (turn === current) draw() })
  const act = (what, work, done) => doing(`${id} ${what}`, async () => { await work(); before = ''; bad = false; await refresh() }, () => bad ? null
    : view.busy ? 'Saved on this device. Too many changes were made at once, so we’ll send it in a minute.'
    : view.waiting ? 'Saved on this device. We’ll send it when you’re online.' : typeof done === 'function' ? done() : done)

  let friendsCode // shows the QR code for friends and family
  const banner = html`<p class="banner" id="banner" role="status" hidden></p><p class="banner" id="doubt" role="alert" hidden>Something about this list doesn’t add up. Check with the person who made it before you buy anything.</p>`
  if (owner) {
    put(app, html`${banner}<div class="maker-head"><div><h1 class="h" id="title" dir="auto"></h1><div class="ways"><button class="more" id="change-open" type="button" aria-expanded="false" aria-controls="change">Change the name, date or look</button><a class="more" href="#">Make another list</a></div></div><div class="share"><p>Anyone you send the link to can see your list.</p><div class="act"><button class="btn" id="copy-list" type="button">Copy link for friends and family</button><button class="btn quiet" id="qr-list" type="button">Show QR code</button></div>${linkBox('list-box', 'Link for friends and family')}</div></div>
      <div class="wrap">
        <section id="change" hidden><h2 class="form-title">Change the name, date or look</h2>${detailsForm(view.details, 'Save changes', true)}</section>
        <details class="panel ${memory.get(`saved:${id}`) ? '' : 'alertish'}" id="own-link" ${memory.get(`saved:${id}`) ? '' : new Safe('open')}><summary>Your own link: keep it safe</summary>
          <p>You’ll need this to change your list on another phone or computer, or if this browser forgets it. We can’t send it to you again. Don’t share it: anyone who has it can change your list.</p>
          ${!memory.lasts(`own:${id}`) && html`<p><strong>This browser won’t remember this list.</strong> Save your own link now, before you close or reload this page. Without it, you can’t change your list again.</p>`}
          <div class="act"><button class="btn" id="copy-own" type="button">Copy my own link</button><a class="btn quiet" id="mail-own">Email it to myself</a><button class="btn quiet" id="qr-own" type="button">Print it as a QR code</button></div>${linkBox('own-box', 'Your own link')}</details>
      </div>
      <div class="wrap maker-main"><div><form class="form" id="gift-form"></form></div>
      <div class="maker-list">${knowing}${arrangeBar(true)}<ul id="gifts"></ul></div></div>
      <div class="wrap">${filePart}
        <section class="part"><div><h2>Finished with it?</h2><p>Once a list is closed, nobody can open it again, including you. It can’t be undone. We erase what’s in it. Scrambled copies that other people’s devices already hold may stay there, but only someone with the link could read them.</p></div><div class="act"><button class="btn final" id="delete" type="button">Close this list</button></div></section></div>${foot()}${status}<dialog class="dialog"></dialog>`)
    const ownUrl = home() + editLink(info.ownerKey)
    const savedOwn = () => { memory.set(`saved:${id}`, true); $('#own-link').classList.remove('alertish') }
    $('#copy-list').onclick = () => copyLink(shareAt(themeOf(view.details)) + link, 'Link copied. Paste it into a message to friends and family.', $('#list-box'))
    $('#copy-own').onclick = async () => { if (await copyLink(ownUrl, 'Copied. Save it somewhere only you can see.', $('#own-box'))) savedOwn() }
    $('#mail-own').href = `mailto:?subject=${encodeURIComponent('My own gift list link (don’t share)')}&body=${encodeURIComponent(`Use this link to change my gift list:\n\n${ownUrl}\n\nDon’t forward this. Anyone who has it can change the list.\n\nIf that address ever stops working, this one opens it too:\n${COPY}${editLink(info.ownerKey)}`)}`
    $('#mail-own').onclick = savedOwn
    $('#qr-list').onclick = () => friendsCode()
    friendsCode = () => showCode({ link: shareAt(themeOf(view.details)) + link, what: 'For friends and family', about: 'Anyone who scans this can see your list and say what they’re getting. You could put it on an invitation.', onPaper: 'Scan this to see the list, and say what you’re getting so no one else buys the same thing.' })
    $('#qr-own').onclick = () => showCode({ link: ownUrl, what: 'Your own link. Don’t share it.', about: 'Scan this to change your list from another phone or computer. Keep it somewhere safe and don’t share it: anyone who scans it can change your list.', spare: COPY + editLink(info.ownerKey), kept: savedOwn })
    wireKnowing()
    $('#delete').onclick = () => askToClose()
    const panel = $('#change'), opener = $('#change-open'), form = $('#details-form')
    const showChange = on => {
      if (!on && (panel.contains(document.activeElement) || document.activeElement === document.body)) opener.focus() // before it closes, or the keyboard would be lost
      panel.hidden = !on; opener.setAttribute('aria-expanded', on)
      if (on) form.elements.title.focus()
    }
    opener.onclick = () => showChange(panel.hidden) // what's typed stays, unless they cancel
    form.querySelector('[data-cancel]').onclick = () => { renew(view.details, view.details, true); showChange(false) }
    renew = wireDetails(form, async read => {
      // Looks for changes from other devices first, so saving this form can't undo them.
      const { when, day } = view.details, moved = day && !sees(view.details) && read().when !== when
      if (!await act('details', async () => { await refresh(); await list.saveDetails({ ...view.details, ...read() }) }, moved ? 'Saved. If the event has moved, change its day under “Surprises” too.' : 'Saved.') || turn !== current) return
      renew(view.details, view.details, true)
      showChange(false)
    }, view.details)
  } else {
    put(app, html`${banner}<div id="header"></div><div class="wrap"><div class="intro"><h2 class="count" id="count"></h2><p class="hint" id="hint">Tap “I’m getting this” so no one else buys the same thing. Not bought it yet? You can hold it for 3 days.</p><p id="to-shopping" hidden><a class="aside" href="#shopping">Your shopping list</a></p></div>
      ${arrangeBar(false)}<ul class="gifts" id="gifts"></ul><p class="own-hint">Is this your list? Open it with your own link instead, so the surprise isn’t spoiled.</p>
      <section class="part"><div><h2>Want a list of your own?</h2><p>It’s free, and nobody needs to sign up.</p></div><a class="btn quiet" href="#">Make your own list</a></section>${filePart}</div>${foot()}${status}<dialog class="dialog"></dialog>`)
  }

  $('#sort').onchange = $('#from').oninput = $('#to').oninput = drawGifts
  if (!owner) $('#surprise').onclick = () => {
    const { from, to } = wantedRange(), i = pickOne(view.items.filter(i => within(i, from, to)), lastPick)
    if (!i) return say(from === null && to === null ? 'There’s nothing left to pick.' : 'There’s nothing left to pick in that price range.', true)
    showPick(i)
  }
  $('#save-file').onclick = () => { saveFile(id, link, view.details.title); say('Saved. Look in your downloads.') }

  let forms = 0, editing = null // which form is showing now, and the gift it changes
  function giftForm(i = null) {
    const form = $('#gift-form'), here = ++forms
    editing = i?.id ?? null
    put(form, html`<h2 class="wide form-title">${i ? 'Change this gift' : 'Add a gift'}</h2>
      <label class="field wide">Link (optional)<input name="url" type="url" maxlength="2000" placeholder="https://" autocomplete="off" value="${i?.url ?? ''}"><small>From any shop. Paste it here and we’ll try to fill in the name. Links from many shops, such as Amazon, get a picture too, and some get a price.</small></label>
      <div class="wide"><label class="field">What would you like?<input name="name" dir="auto" required maxlength="200" autocomplete="off" value="${i?.name ?? ''}"></label><p class="filled" role="status"></p></div>
      <div class="pictures wide" hidden><div class="picture-row"><div class="stage"></div><label><input type="checkbox" name="showPicture" checked>Show this picture</label></div><p class="filled" role="status"></p></div>
      <fieldset class="pick wide"><legend>Does it have to be this one?</legend>
        <label><input type="radio" name="exact" value="no" ${i?.exact ? '' : new Safe('checked')}>Something similar is fine${iconSimilar}</label>
        <label><input type="radio" name="exact" value="yes" ${i?.exact ? new Safe('checked') : ''}>This exact one, please${iconExact}</label></fieldset>
      <fieldset class="pick wide"><legend>How much would you like it?</legend>
        ${[[1, 'I’d really love this'], [0, 'I’d like this'], [-1, 'Nice to have']].map(([n, label]) => html`<label><input type="radio" name="want" value="${n}" ${(i?.want ?? 0) === n ? new Safe('checked') : ''}>${label}</label>`)}<small>What you’d love most goes to the top of your list.</small></fieldset>
      <div><label class="field">Price (optional)<input name="price" maxlength="40" autocomplete="off" value="${i?.price ?? ''}"></label><p class="filled" role="status"></p></div>
      <label class="field many">How many<input name="quantity" type="number" min="1" max="99" required value="${i?.quantity ?? 1}"></label>
      <div class="more-choices wide"><div class="rows"></div><button class="btn quiet" type="button" data-more>Add another choice</button><small>Happy with any one of a few things? Add them all here. Once someone picks one, the whole gift is taken.</small></div>
      <button class="btn wide">${i ? 'Save changes' : 'Add to list'}</button>${i && html`<button class="btn quiet wide" type="button" data-cancel>Cancel</button>`}`)
    // Fill in the name from the link, but never replace something the person typed.
    const { url, name, price } = form.elements, [note, , priceNote] = form.querySelectorAll('.filled') // for the name, the picture and the price

    // Gifts from some shops get their picture from the link. It can be hidden if it's the wrong one.
    const box = form.querySelector('.pictures'), stage = box.querySelector('.stage'), showIt = form.elements.showPicture, pictureNote = box.querySelector('.filled')
    let giftId = i?.id ?? crypto.randomUUID() // stays the same if a save has to be tried again
    let hide = !!i?.noPicture, picture = null
    const asking = new Set() // shops that are still answering
    const answers = new Map([i, ...(i?.choices ?? [])].filter(c => c?.picture).map(c => [c.url, { picture: c.picture, old: true }])) // link -> what the shop said. Old ones are from last time
    const answer = link => answers.get(link)?.picture ?? ''
    const findPicture = async () => {
      const wanted = pictureOf({ url: url.value, picture: answer(url.value) }), tip = pictureTip(url.value)
      if (!wanted) pictureNote.textContent = tip
      box.hidden = !wanted && !tip
      if (wanted === picture) return !!photos.get(wanted)
      if (picture !== null && url.value !== i?.url) hide = false // a different product
      picture = wanted
      box.classList.remove('found')
      if (!wanted) return false
      pictureNote.textContent = 'Looking for a picture…'
      const found = await pictureLoads(wanted, anonymous(wanted))
      if (wanted !== picture) return
      photos.set(wanted, found)
      if (found) put(stage, html`<img class="photo" src="${wanted}" ${withoutCookies(wanted)} alt="The picture for this gift">`)
      box.classList.toggle('found', found)
      showIt.checked = !hide
      pictureNote.textContent = found ? 'We found this picture using the link. Untick the box if it’s not right.' : 'We couldn’t find a picture for that link, so we’ll show a drawing.'
      return found
    }
    showIt.onchange = () => { hide = !showIt.checked }

    const waiting = () => {
      box.hidden = false
      box.classList.remove('found')
      picture = '' // so whatever is found next counts as new
      pictureNote.textContent = 'Asking the shop about this…'
    }
    // Fills in the rest from a link, but never replaces something the person typed.
    function fillFrom({ url, name, price, note, priceNote }, showPicture, waiting) {
      let named = '', priced = ''
      const fill = async () => {
        const link = url.value = tidyLink(url.value)
        if (canAsk(link) && (answers.get(link)?.old ?? true)) {
          waiting()
          const answer = askShop(link).then(said => { if (said) answers.set(link, said) })
          asking.add(answer); await answer; asking.delete(answer)
          if (url.value !== link) return
          note.textContent = ''
        }
        showPicture()
        const said = answers.get(link), web = isWebLink(link)
        if (!price.value.trim() || price.value === priced) {
          price.value = priced = said?.price ?? ''
          priceNote.textContent = priced ? 'This is the shop’s price today. Change it if it’s not right.' : web ? 'We couldn’t get a price from that shop, so type it if you know it.' : ''
        } else priceNote.textContent = said?.price && said.price !== price.value.trim() ? `The shop’s price today is ${said.price}.` : ''
        if (name.value.trim() && name.value !== named) return
        const found = said?.name || nameFromLink(link)
        if (found === named && found) return
        name.value = named = found
        note.textContent = found ? 'We got this name using the link. Change it if it’s not right.' : web ? 'We couldn’t find a name in that link, so please type one.' : ''
      }
      url.addEventListener('paste', () => setTimeout(fill))
      url.addEventListener('change', fill)
      name.addEventListener('input', () => { note.textContent = '' })
      price.addEventListener('input', () => { priceNote.textContent = '' })
      // Opened to be changed, with only a drawing: the shop may have a picture by now.
      const link = url.value
      showPicture().then(found => { if (found === false && url.value === link && here === forms && canAsk(link)) fill() })
    }
    fillFrom({ url, name, price, note, priceNote }, findPicture, waiting)

    // Other things that would do just as well. With any of these, the gift is one of several, so “How many” goes away.
    const rows = form.querySelector('.rows'), more = form.querySelector('[data-more]'), all = () => [...rows.children]
    const parts = row => Object.fromEntries([...row.querySelectorAll('input')].map(x => [x.dataset.is, x]))
    let first = i?.first ?? 'first', count = 0
    const recount = () => {
      all().forEach((row, n) => { row.querySelector('legend').textContent = `Choice ${n + 2}`; row.querySelector('button').textContent = `Remove choice ${n + 2}` })
      form.querySelector('.many').hidden = all().length > 0
      more.hidden = all().length >= MOST_CHOICES - 1
    }
    function addRow(c) {
      const row = document.createElement('fieldset'), n = `${here}-${++count}`
      row.className = 'choice-form'
      row.dataset.id = c?.id ?? crypto.randomUUID()
      put(row, html`<legend></legend><label class="field wide">Its link (optional)<input data-is="url" type="url" maxlength="2000" placeholder="https://" autocomplete="off" value="${c?.url ?? ''}"></label>
        <div class="wide"><label class="field">What is it?<input data-is="name" dir="auto" required maxlength="200" autocomplete="off" value="${c?.name ?? ''}"></label><p class="filled" role="status"></p></div>
        <div class="wide"><label class="field">Its price (optional)<input data-is="price" maxlength="40" autocomplete="off" value="${c?.price ?? ''}"></label><p class="filled" role="status"></p></div>
        <label class="choice-picture wide" hidden><img alt="The picture for this choice"><input data-is="show" id="show-${n}" type="checkbox" ${c?.noPicture ? '' : new Safe('checked')}>Show its picture</label>
        <button class="text wide" type="button"></button>`)
      rows.append(row)
      const at = parts(row), [note, priceNote] = row.querySelectorAll('.filled'), shown = row.querySelector('.choice-picture')
      let looking = null
      const look = async () => {
        const wanted = looking = pictureOf({ url: at.url.value, picture: answer(at.url.value) })
        shown.hidden = true
        const found = !!wanted && await pictureLoads(wanted, anonymous(wanted))
        if (wanted !== looking) return
        if (wanted) photos.set(wanted, found)
        if (!found) return false
        const img = shown.querySelector('img')
        if (anonymous(wanted)) img.crossOrigin = 'anonymous'
        img.src = wanted
        shown.hidden = false
        return true
      }
      fillFrom({ ...at, note, priceNote }, look, () => { note.textContent = 'Asking the shop about this…' })
      row.querySelector('button').onclick = () => {
        const next = row.nextElementSibling ?? row.previousElementSibling
        row.remove(); recount(); typed = true
        ;(next?.querySelector('button') ?? more).focus()
      }
      recount()
      return at
    }
    for (const c of i?.choices.slice(1) ?? []) addRow(c)
    more.onclick = () => addRow().url.focus()
    recount()
    const asTheyWere = JSON.stringify((i?.choices.slice(1) ?? []).map(({ id, name, url, price, noPicture }) => ({ id, name, url, price, noPicture })))
    let last = null, typed = false // what was sent last from this form, and whether anything was typed since
    form.oninput = () => { typed = true }
    form.onsubmit = async e => {
      e.preventDefault()
      const f = Object.fromEntries(new FormData(form))
      if (!f.name.trim()) return say('Say what you’d like first.', true)
      if (!i && last && (last.name !== f.name || last.url !== f.url)) giftId = crypto.randomUUID() // the next gift, typed while the last one was still being saved
      last = f; typed = false
      const others = all().map(row => { const at = parts(row); return { id: row.dataset.id, name: at.name.value.trim(), url: at.url.value.trim(), price: at.price.value.trim(), noPicture: !at.show.checked } })
      if (others.some(o => !o.name)) return say('Say what each choice is first.', true)
      const late = !i && !f.price.trim() && asking.size > 0 // the price may still be on its way
      const gift = { id: giftId, first, name: f.name.trim(), url: f.url.trim(), price: f.price.trim(), quantity: others.length ? 1 : Number(f.quantity), exact: f.exact === 'yes', want: Number(f.want), added: i?.added ?? Date.now() / 1000, noPicture: hide, others }
      const save = async () => {
        await Promise.all(asking) // the shop may still be answering
        if (i) await refresh() // a gift is saved whole, so get what other devices changed first
        const now = i && find(i.id)
        if (i && !now) throw new SaveError('taken off')
        // Anything not changed here stays as it is now, in case it was changed on another device meanwhile.
        if (i) for (const k of ['name', 'url', 'price', 'quantity', 'exact', 'want', 'noPicture']) if (gift[k] === i[k]) gift[k] = now[k]
        if (i && JSON.stringify(others) === asTheyWere) { gift.others = now.choices.slice(1); if (gift.others.length) gift.quantity = 1 }
        if (late) gift.price = answers.get(gift.url)?.price ?? ''
        gift.others = gift.others.map(({ picture, ...o }) => ({ ...o, ...(!pictureUrl(o.url) && { picture: answer(o.url) || picture || '' }) }))
        if (!pictureUrl(gift.url)) gift.picture = answer(gift.url) || (now?.url === gift.url ? now.picture : '')
        await list.saveItem(gift)
      }
      const { added, ...same } = gift
      const saved = await act(`gift ${JSON.stringify(same)}`, save, i ? 'Saved.' : 'Added.')
      // A price range that would hide what was just saved is cleared.
      if (saved && turn === current && !$(`li[data-gift="${CSS.escape(gift.id)}"]`)) unfilter()
      // Empties the form, unless something else has been typed or opened there meanwhile.
      if (saved && here === forms && turn === current && last === f && !typed) { giftForm(); form.elements.url.focus({ preventScroll: !!i }) }
    }
    form.querySelector('[data-cancel]')?.addEventListener('click', () => {
      giftForm()
      const back = $(`[data-act=edit][data-id="${CSS.escape(i.id)}"]`) ?? form.elements.url
      back.focus()
    })
    if (i) { form.scrollIntoView({ block: 'start' }); form.elements.name.focus({ preventScroll: true }) }
  }

  const dialog = $('dialog')
  let lastPick = null
  function ask({ title, text, yes, keep = 'Cancel', run, no }) {
    put(dialog, html`<form method="dialog"><h2 id="dialog-title">${title}</h2><p>${text}</p><div class="act"><button class="btn quiet" value="no">${keep}</button><button class="btn" value="yes">${yes}</button></div></form>`)
    openDialog(run, no)
  }
  // A link as a QR code in the list's own look, to print or save. While this is open, only its page prints (see style.css).
  // `spare` is the second address. Gives back a way to save it, `save(plain)`, if it could be shown.
  async function showCode({ link, what, about, onPaper = about, spare, kept }) {
    let code
    try { code = await import('./qr.js') } catch (err) { console.warn(err); return say('Couldn’t show that. Check your internet connection and try again.', true) }
    if (turn !== current || dialog.open) return
    const d = view.details, theme = themeOf(d), title = d.title || 'Gift list'
    put(dialog, html`<form method="dialog"><div class="paper-head">${header(spare ? { ...d, when: '', note: '' } : d)}</div>
      <div class="card"><div class="card-top"><span class="card-gift">${drawing(wrapped(theme, 'present 46', 2))}</span><div><h2 id="dialog-title" dir="auto">${title}</h2><p>${what}</p></div></div><div class="code">${drawing(code.qrDrawing(link, code.codeColour(theme.style)))}</div></div>
      <p class="about-code">${about}</p><div class="on-paper"><p>${onPaper}</p><p>Without a camera, type this address:</p><p class="address">${link}</p>${spare && html`<p>If that address ever stops working, use this one:</p><p class="address">${spare}</p>`}</div>
      <div class="act"><button class="btn" type="button" data-print>Print a full page</button><button class="btn quiet" type="button" data-save="styled">Save as a picture</button><button class="btn quiet" type="button" data-save="plain">Save in black and white</button><button class="btn quiet" value="no">Close</button></div></form>`)
    dialog.classList.add('for-print')
    dialog.querySelector('[data-print]').onclick = () => { kept?.(); print() }
    const save = async plain => {
      const look = !plain && { style: theme.style, lines: [title, what], font: getComputedStyle($('#dialog-title')).fontFamily }
      try { download(await code.qrPicture(link, look), `${title} - ${spare ? 'own link' : 'for friends and family'}${plain ? ' - plain' : ''}`, 'png'); kept?.(); say('Saved. Look in your downloads.'); return true } catch (err) { console.warn(err); say('Couldn’t save the picture. You can print it instead.', true); return false }
    }
    for (const b of dialog.querySelectorAll('[data-save]')) b.onclick = () => save(b.dataset.save === 'plain')
    const close = () => dialog.classList.remove('for-print')
    openDialog(close, close)
    return save
  }
  // Browsers say a box has closed a moment later. If another has opened by then, that isn't about this one.
  function openDialog(run, no) {
    dialog.setAttribute('aria-labelledby', 'dialog-title')
    dialog.returnValue = ''
    dialog.onclose = () => { if (dialog.open) return; const said = dialog.returnValue; if (said === 'yes' || said === 'hold') run(said); else no?.() }
    dialog.showModal()
  }
  // `run` gets a promise of whether it worked. The start page opens a moment later, so whoever asked hears back first.
  const askToClose = (then = {}) => ask({ title: 'Close this list?', text: 'Nobody will be able to open it again, including you. Everything on it will be erased, and it can’t be undone.', yes: 'Close it', run: () => {
    const done = doing('close', async () => {
      await list.deleteList()
      forgetList(id)
      sayNext = 'Your list is closed. Nobody can open it now.'
      setTimeout(() => { if (turn === current) location.hash = '' })
    }, 'Your list is closed. Nobody can open it now.')
    then.run?.(done)
  }, no: then.no })
  // One gift picked at random, on its own. "Show me another" swaps it without closing the box.
  function showPick(first) {
    let i = first
    const open = () => { const { from, to } = wantedRange(); return view.items.filter(g => within(g, from, to)) }
    put(dialog, html`<form method="dialog"><p>How about this one?</p><div id="suggested" role="status"></div>
      <div class="act"><button class="btn" value="yes">I’m getting this</button>${pickOne(open(), first.id)?.id !== first.id && html`<button class="btn quiet" type="button" data-another>Show me another</button>`}<button class="btn quiet" value="no">Close</button></div></form>`)
    const show = () => { lastPick = i.id; put($('#suggested'), html`<div class="dialog-top"><div class="stage">${giftArt(themeOf(view.details), i, 0, i.choices.length ? '' : photo(i))}</div><div><h2 id="dialog-title" dir="auto">${i.title}</h2>${facts(i)}${choiceLine(i)}</div></div>`) }
    show()
    const another = dialog.querySelector('[data-another]')
    if (another) another.onclick = () => { i = pickOne(open(), i.id) ?? i; show() }
    openDialog(() => {
      const now = find(i.id) // it may have been taken or changed while the box was open
      if (now?.free && !now.removed) askToGet(now)
      else say('Someone else got to this first.', true)
    })
  }
  function askToGet(i) {
    let many = 1
    put(dialog, html`<form method="dialog"><div class="dialog-top"><div class="stage">${giftArt(themeOf(view.details), i, 1, i.choices.length ? '' : photo(i))}</div><div><h2 id="dialog-title" dir="auto">${i.choices.length ? 'Which one are you getting?' : i.name}</h2>${facts(i)}${choiceLine(i)}</div></div>
      ${i.choices.length > 0 && html`<fieldset class="pick"><legend>Pick one</legend>${i.choices.map(c => html`<label><input type="radio" name="choice" value="${c.id}" required><span dir="auto">${c.name}</span>${c.price && html`<b>${c.price}</b>`}</label>`)}</fieldset>`}
      ${i.free > 1 && html`<div class="field"><span>How many are you getting?</span><div class="stepper"><button type="button" aria-label="One fewer">−</button><output aria-label="How many" tabindex="-1">1</output><button type="button" aria-label="One more">+</button></div></div>`}
      <label class="field">Your name (optional)<input name="who" dir="auto" maxlength="60" autocomplete="given-name" value="${memory.get('name', '')}"><small>Shown to others who have the link, so they know who’s getting it.</small></label>
      ${!memory.lasts(`me:${id}`) && html`<p><strong>This browser won’t remember what you pick.</strong> If you close or reload this page, you won’t be able to change your mind here.</p>`}
      <p>Not bought it yet? Hold it for 3 days, so no one else gets it while you shop. After that, anyone can get it again.</p>
      <div class="act"><button class="btn" value="yes">I’ll get it</button><button class="btn quiet" value="hold">Hold it for 3 days</button><button class="btn quiet" value="no" formnovalidate>Cancel</button></div></form>`)
    const step = dialog.querySelector('.stepper')
    if (step) {
      const [less, out, more] = step.children
      const set = n => { many = n; out.value = n; const on = document.activeElement; less.disabled = n <= 1; more.disabled = n >= i.free; if (on.matches(':disabled')) out.focus() } // a button that's switched off would lose the keyboard
      less.onclick = () => set(many - 1); more.onclick = () => set(many + 1); set(1)
    }
    openDialog(said => {
      const name = dialog.querySelector('[name=who]').value.trim()
      memory.set('name', name)
      const save = said === 'hold' ? hold : claim
      save(i, many, name, dialog.querySelector('[name=choice]:checked')?.value)
    })
  }
  const claim = (i, quantity, name, choice) => act(`get ${i.id} ${quantity} ${name}`, async () => {
    await list.claim({ itemId: i.id, quantity, name, choice })
    notePick({ ...i, claims: [{ mine: true, choice: i.choices.find(c => c.id === choice) ?? { ...i, id: i.first } }] })
  }, () => {
    const mine = find(i.id)?.claims.find(c => c.mine)
    if (!mine?.secured) return 'Someone else got to this first.'
    return mine.secured === mine.quantity ? 'Saved. You’re getting this.' : `Only ${mine.secured} more ${mine.secured > 1 ? 'were' : 'was'} needed, and you picked ${mine.quantity}.`
  })
  const hold = (i, quantity, name, choice) => act(`hold ${i.id} ${quantity} ${name}`, () => list.hold({ itemId: i.id, quantity, name, choice }), () => {
    const mine = find(i.id)?.holds.find(h => h.mine)
    return mine?.secured ? `Saved. ${mine.secured < mine.quantity ? `Only ${mine.secured} more ${mine.secured > 1 ? 'were' : 'was'} left to hold. ` : ''}You’re holding this until ${until(mine)}.` : 'Someone else got to this first.'
  })
  const drop = i => act(`drop ${i.id}`, async () => { await list.withdraw(i.id); notePick(i, false) }, i.removed ? 'Done.' : 'Done. Someone else can get it now.')
  // If someone has picked it, or is holding it, the maker is warned, without saying who. That comes only after they've said yes once: otherwise
  // opening this box and choosing Cancel would be a free way to find out what's been picked. Saying yes to a gift nobody has picked takes it off.
  function askToRemove(i, then = {}, buying = false) {
    const takeOff = () => { const done = act(`remove ${i.id}`, async () => { await list.removeItem(i); if (editing === i.id) giftForm() }, 'Taken off your list.'); then.run?.(done) }
    const warnFirst = async () => {
      say('One moment…')
      try { await Promise.race([refresh(), new Promise(r => setTimeout(r, 3000))]) } catch (err) { console.warn(err) } // someone may have picked it just now
      if (turn !== current) return then.no?.()
      say('')
      if (dialog.open) { then.no?.(); return say('That gift is still on your list. Try again to take it off.', true) } // they've opened something else meanwhile
      const now = find(i.id)
      if (!now || ![...now.claims, ...now.holds].some(c => c.secured)) return takeOff()
      ask({ title: 'Someone may have this covered', text: buying ? 'So you may not need to buy it. If you still want to, we’ll take it off your list and they’ll be told.' : `If you still take ${quote(i.title)} off your list, they’ll be told.`, yes: 'Take it off anyway', keep: 'Keep it on my list', run: takeOff, no: then.no })
    }
    ask({ ...(buying ? { title: 'Buying this yourself?', text: `Tell us before you buy it. We’ll take ${quote(i.title)} off your list, so no one else gets it too.${i.quantity > 1 ? ' If you’re only buying some of them, choose “Change” and lower how many instead.' : ''}` }
      : { title: 'Take this off your list?', text: `${quote(i.title)} will disappear from your list. If someone has already said they’ll get it, they’ll be told.` }), yes: 'Take it off', run: warnFirst, no: then.no })
  }

  $('#gifts').onclick = e => {
    const b = e.target.closest('[data-act]')
    if (!b) return
    const i = find(b.dataset.id)
    if (b.dataset.act === 'checked' && i) { notePick(i); draw(); say('OK. You’re still getting this.') }
    else if (b.dataset.act === 'keep') { memory.set('kept', [...memory.get('kept', []), b.dataset.id].slice(-200)); draw() }
    else if (!i) return
    else if (b.dataset.act === 'get') askToGet(i)
    else if (b.dataset.act === 'bought') { const h = i.holds.find(h => h.mine); if (h) claim(i, h.secured, h.name, i.choices.length ? h.choice?.id : undefined) }
    else if (b.dataset.act === 'drop') drop(i)
    else if (b.dataset.act === 'edit') giftForm(i)
    else if (b.dataset.act === 'remove') askToRemove(i)
    else if (b.dataset.act === 'own') askToRemove(i, {}, true)
  }

  if (owner) giftForm()
  const same = async work => { if (turn !== current) throw new Error('That list isn’t open any more.'); return forAssistant(work) }
  // Asks on the page, and waits for the person's own answer. `kept` is what to say if it's no.
  const personDecides = (askThem, kept) => {
    if (dialog.open) throw new Error('The page is asking the person something else. Try again when they’ve answered.')
    return new Promise(done => askThem({ run: done, no: () => { say(kept); done(true) } }))
  }
  offerTools(owner ? 'makerTools' : 'friendTools', {
    view: () => view, get link() { return shareAt(themeOf(view.details)) + link },
    saveGift: (change, i) => same(() => act(`gift ${i?.id} ${JSON.stringify(change)}`, async () => {
      unfilter() // so the maker sees what the assistant saves
      if (i) await refresh()
      const now = i && find(i.id)
      if (i && !now) throw new SaveError('taken off')
      const { url, name, price, quantity, exact, want, added, noPicture, picture, first, others } = { want: 0, added: Date.now() / 1000, noPicture: false, ...now, others: now?.choices.slice(1), ...change }
      await list.saveItem({ id: i?.id, name, url: tidyLink(url), price, quantity: others?.length ? 1 : quantity, exact, want, added, noPicture, ...(others?.length && { others }), ...(first && { first }), ...(picture && url === now?.url && { picture }) })
    }, i ? 'Saved.' : 'Added.')),
    saveDetails: change => same(() => act(`details ${JSON.stringify(change)}`, async () => { await refresh(); await list.saveDetails({ ...view.details, ...change }) }, 'Saved.')),
    removeGift: i => same(() => personDecides(then => askToRemove(i, then), `Kept ${quote(i.title)}.`)),
    // Only ever the code for friends and family. The one for their own link is theirs to open.
    showCode: picture => same(async () => {
      if (dialog.open) throw new Error('The page is showing the person something else. Try again when they’ve closed it.')
      const save = await friendsCode()
      if (!save) return false
      if (!picture) say('The QR code is on the page.')
      return !picture || save(picture === 'black_and_white')
    }),
    closeList: () => same(() => personDecides(askToClose, 'The person decided to keep the list open.')),
    claim: (i, many, name, choice) => same(() => claim(i, many, name, choice)), hold: (i, many, name, choice) => same(() => hold(i, many, name, choice)), withdraw: i => same(() => drop(i)),
  })
  before = looksLike()
  draw()
  tell({ items: [] })
  loadPhotos(view.items)
  // Someone else may pick a gift while this page is open, or while it was in the background.
  const check = () => { if (turn !== current) return stop(); if (!document.hidden && !busy.size) refresh() }
  const timer = setInterval(check, 20_000)
  const stop = () => { clearInterval(timer); removeEventListener('online', check); removeEventListener('news', check); document.removeEventListener('visibilitychange', check) }
  document.addEventListener('visibilitychange', check)
  addEventListener('online', check)
  addEventListener('news', check) // another device had something new
}

function messagePage(title, note, retry = false) {
  wear(themeOf())
  document.title = title
  put(app, html`${header({ title, note })}<div class="wrap start"><p class="empty">${retry ? html`<button class="btn" id="retry" type="button">Try again</button>` : html`<a href="#">Make a gift list</a>`}</p></div>${foot()}`)
  if (retry) $('#retry').onclick = () => route().then(announce)
}

async function route() {
  const turn = ++current
  helpers.abort(); helpers = new AbortController()
  openId = null
  scrollTo(0, 0)
  if (location.hash.length < 2) return startPage()
  if (location.hash === '#shopping') return shoppingPage(turn)
  if (location.hash === '#nerds') return location.replace('nerds') // its address until it got a page of its own
  let info
  try { info = await readLink(location.hash) } catch { return messagePage('This link doesn’t open a gift list', 'Part of it may be missing. Ask for it to be sent again.') }
  try { await listPage(info, turn) } catch (err) {
    console.error(err)
    if (turn === current) messagePage('Something went wrong', 'Your list is safe. Please try again.', true)
  }
}
// Tells screen reader and keyboard users that the page has changed.
const announce = () => { const h = $('h1'); if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }) } }
let sayNext = '' // a message for the next page
addEventListener('hashchange', () => route().then(() => { announce(); if (sayNext) { say(sayNext); sayNext = '' } sendOthers() }))
route().then(() => { help(); sendOthers(); sendNotes() })
// Keeps the site itself on this device, so it opens without internet. See sw.js.
navigator.serviceWorker?.register(trusted.createScriptURL('sw.js')).catch(err => console.warn(err))
