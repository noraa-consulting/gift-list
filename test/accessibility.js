// WCAG 2.2 A/AA check of every look and state. `npm run test:a11y` runs it at three widths.
// By hand: npm run a11y:on, npm start, then in the browser console:
//   const A = await import('/vendor/audit-test-only.js'); await A.build(); await A.audit()
// Try it at 320, 740 and 1280 pixels wide. An empty "bad" list is a pass. npm run a11y:off removes it again.
import './axe-test-only.js'
import { createList, openList } from '../store.js'
import { readLink, toText } from '../secret.js'
import { generateSecretKey } from './sign.js'
const wait = ms => new Promise(r => setTimeout(r, ms))
const q = s => document.querySelector(s)
const until = async f => { for (let i = 0; i < 60; i++) { if (f()) return; await wait(50) } throw new Error('timed out: ' + f) }
const mem = (k, v) => v === undefined ? JSON.parse(localStorage.getItem('gift:' + k)) : localStorage.setItem('gift:' + k, JSON.stringify(v))
export async function build() {
  const out = {}
  // One theme for each way of arranging the page. Every theme's colours are checked in scripts/themes.mjs.
  const { themes } = await (await fetch('/themes/index.json')).json(), kinds = [...new Map(themes.map(t => [t.layout, t]).reverse()).values()]
  for (const { id: theme, occasion } of kinds) {
    const look = theme
    const { ownerKey, info, link } = await createList({ title: 'A list for ' + occasion, look: occasion, theme, when: 'Saturday 9 January', note: 'Only if you would like to.', years: occasion === 'anniversary' ? 40 : 7 })
    const owner = await openList(info), friends = await readLink(link)
    const mine = generateSecretKey()
    const me = await openList(friends, { guestKey: mine }), sam = await openList(friends, { guestKey: generateSecretKey() })
    const ids = {}
    for (const [k, g] of Object.entries({ open: { name: 'Teapot', url: 'https://example.com/t', price: '$38' }, some: { name: 'Wine glasses, plain ones that go in the dishwasher', quantity: 4, price: '$9', exact: true }, full: { name: 'Lamp', want: -1 }, mine: { name: 'Drill', exact: true }, beaten: { name: 'Jigsaw' }, gone: { name: 'Vase' }, one: { name: 'Mug', want: 1, price: '$12', others: [{ id: 'b', name: 'A bowl for cereal, soup and nearly everything else', url: 'https://www.amazon.com/dp/B00006JSUA', price: '$14.50' }, { id: 'c', name: 'Plate' }] } })) ids[k] = (await owner.saveItem({ quantity: 1, ...g })).tags[0][1]
    await owner.load()
    for (const [k, g] of [['open', { name: 'Teapot', url: 'https://www.amazon.com/dp/B00006JSUA', price: '$38' }], ['mine', { name: 'Drill', exact: true, url: 'https://www.amazon.com/dp/B07FZ8S74R' }]]) await owner.saveItem({ quantity: 1, ...g, id: ids[k] })
    for (const k of ['some', 'full', 'beaten']) await sam.claim({ itemId: ids[k], name: 'Sam', quantity: 1 })
    for (const k of ['mine', 'beaten', 'gone']) await me.claim({ itemId: ids[k], name: 'Lena' })
    await me.hold({ itemId: ids.open, name: 'Lena' }); await (await openList(friends, { guestKey: generateSecretKey() })).hold({ itemId: ids.some, name: 'Lee' })
    await owner.removeItem({ id: ids.gone, name: 'Vase' })
    mem('me:' + info.listId, toText(mine)); mem('picked:' + info.listId, { [ids.mine]: { name: 'Hand drill', url: '', price: '$30', exact: false } }) // so it shows as changed
    out[look] = { link, id: info.listId, own: toText(ownerKey) }
  }
  mem('audit', out); return Object.keys(out)
}
const lum = c => { const [r, g, b] = c.match(/[\d.]+/g).map(Number).map(v => (v /= 255) <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4); return .2126 * r + .7152 * g + .0722 * b }
const ratio = (a, b) => { const p = document.createElement('i'); q('#app').append(p); const get = v => { p.style.color = `var(--${v})`; return lum(getComputedStyle(p).color) }; const [x, y] = [get(a), get(b)].sort((m, n) => n - m); p.remove(); return +((x + .05) / (y + .05)).toFixed(2) }
async function axeRun(name, bad, maybe) {
  const r = await axe.run(document, { runOnly: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'] })
  for (const v of r.violations) bad.push(`${name}: ${v.id} [${v.tags.some(t => t.startsWith('wcag')) ? 'WCAG' : 'advice'}] x${v.nodes.length} ${v.nodes[0].target} ${(v.nodes[0].any[0]?.message ?? v.nodes[0].all[0]?.message ?? '').slice(0, 130)}`)
  for (const v of r.incomplete) maybe.add(`${v.id}: ${v.nodes.map(n => n.target.join()).slice(0, 3).join(' | ')}`)
  if (document.documentElement.scrollWidth > innerWidth) bad.push(`${name}: page scrolls sideways (${document.documentElement.scrollWidth} > ${innerWidth})`)
  // WCAG 1.4.12 text spacing
  const css = new CSSStyleSheet(); css.replaceSync('*{line-height:1.5!important;letter-spacing:.12em!important;word-spacing:.16em!important}p{margin-bottom:2em!important}')
  document.adoptedStyleSheets = [css]
  if (document.documentElement.scrollWidth > innerWidth) bad.push(`${name}: sideways scroll with wide text spacing`)
  const main = q('dialog[open]') ?? q('#app')
  for (const e of main.querySelectorAll('h1,h2,h3,p,label,button,a,summary,span')) if (e.offsetParent && getComputedStyle(e).overflow !== 'visible' && e.scrollHeight > e.clientHeight + 2) bad.push(`${name}: clipped with wide text spacing: ${e.textContent.slice(0, 30)}`)
  document.adoptedStyleSheets = []
  const art = q('.l-corner .head .art path:last-of-type')
  if (art) { const a = q('.head .art g').getBoundingClientRect(); for (const e of document.querySelectorAll('.head-text > *')) { const range = document.createRange(); range.selectNodeContents(e); for (const b of range.getClientRects()) if (b.right > a.left && b.left < a.right && b.top < a.bottom && b.bottom > a.top) { bad.push(`${name}: text over the artwork at ${innerWidth}`); break } } }
  for (const e of main.querySelectorAll('button,a,input:not(.looks input),summary')) { const b = e.getBoundingClientRect(); if (b.width && (b.width < 20 || b.height < 24) && !(e.type === 'radio')) bad.push(`${name}: small target ${Math.round(b.width)}x${Math.round(b.height)} ${e.textContent.slice(0, 20)}`) }
}
export async function audit() {
  const bad = [], maybe = new Set(), contrast = {}, lists = mem('audit')
  let screens = 0
  const run = async n => { screens++; await axeRun(n, bad, maybe) }
  localStorage.removeItem('gift:kept')
  for (const [look, l] of Object.entries(lists)) {
    localStorage.removeItem('gift:own:' + l.id)
    location.hash = ''; await until(() => q('#details-form') && !q('#gifts')); if (look === 'general') { q('[name=look][value=christmas]').click(); await until(() => !q('[data-themes]').hidden); q('#helping').hidden = false; await run('start page'); const cam = navigator.mediaDevices.getUserMedia; navigator.mediaDevices.getUserMedia = async () => { throw new DOMException('no', 'NotAllowedError') }; try { q('#scan').click(); await until(() => /allowed/.test(q('#scan-says')?.textContent)); await run('scan') } finally { navigator.mediaDevices.getUserMedia = cam; q('dialog').close('no') } }
    location.hash = l.link; await until(() => q('#count')?.textContent)
    await until(() => q('.beaten') && q('.is-mine') && q('[data-act=checked]')); await run(look + ' friends')
    if (look === 'general') { location.hash = 'shopping'; await until(() => q('[data-act=bought]')); await run('shopping'); location.hash = l.link; await until(() => q('.beaten') && q('.is-mine') && q('[data-act=checked]')) }
    const pairs = [['line-strong', 'bg', 3], ['line-strong', 'field', 3], ['accent', 'bg', 3], ['head-ink', 'head-bg', 3], ['accent', 'accent-soft', 4.5], ['accent', 'alert-soft', 4.5], ['on-accent', 'accent', 4.5], ['alert', 'alert-soft', 4.5], ['alert', 'bg', 3], ['ink', 'bg', 4.5], ['ink', 'accent-soft', 4.5], ['ink', 'alert-soft', 4.5], ['soft', 'bg', 4.5], ['soft', 'field', 4.5], ['soft', 'accent-soft', 4.5], ['head-ink', 'head-bg', 4.5], ['head-soft', 'head-bg', 4.5]]
    for (const [a, b, min] of pairs) { const r = ratio(a, b); if (r < min) bad.push(`${look}: ${a} on ${b} is ${r}, needs ${min}`); contrast[look] = Math.min(contrast[look] ?? 99, r) }
    q('[data-act=get][aria-label*=glasses]').click(); await run(look + ' dialog')
    q('dialog').close('no'); q('[data-act=get][aria-label*=bowl]').click(); await run(look + ' choices dialog'); q('dialog').close('no')
    q('#surprise').click(); await run(look + ' suggestion'); q('dialog').close('no')
    const real = window.fetch
    window.fetch = async () => { throw new TypeError('offline') }
    try { q('[data-act=get][aria-label*=glasses]').click(); q('dialog button[value=yes]').click(); await until(() => q('.unsent')); await run(look + ' friends, not connected') } finally { window.fetch = real; localStorage.removeItem('gift:unsent:' + l.id) }
    localStorage.setItem('gift:own:' + l.id, JSON.stringify(l.own)); localStorage.removeItem('gift:saved:' + l.id)
    location.hash = ''; await until(() => q('#details-form') && !q('#gifts')); location.hash = l.link; await until(() => q('#gift-form h2') && q('#gifts li h3'))
    q('.knowing details').open = true; q('[name=often][value=week]').click(); q('[name=show][value=yes]').click(); q('#knowing-form button').click(); await run(look + ' asking before showing')
    q('dialog button[value=yes]').click(); await until(() => /You can see/.test(q('#knowing-now').textContent) && q('.state')); q('#change-open').click(); document.querySelectorAll('details').forEach(d => { d.open = true }); document.querySelectorAll('.link-box').forEach(b => { b.hidden = false }); await run(look + ' own list')
    if (look === 'general') for (const which of ['list', 'own']) { q('#qr-' + which).click(); await until(() => q('.for-print[open]')); await run('QR code, ' + which); q('dialog').close('no') }
    q('[data-act=edit][aria-label*=bowl]').click(); await until(() => document.querySelectorAll('.choice-form').length === 2); q('[data-more]').click(); await run(look + ' choices form'); q('[data-cancel]').click()
    q('[data-act=remove]').click(); await run(look + ' confirm'); q('dialog').close('no')
    q('[data-act=own][aria-label*=glasses]').click(); q('dialog button[value=yes]').click(); await until(() => /Someone may/.test(q('dialog[open] h2')?.textContent)); await run(look + ' warning'); q('dialog').close('no')
  }
  location.hash = '#list-broken'; await until(() => q('h1')?.textContent.startsWith('This link')); await run('message page')
  return { width: innerWidth, screens, bad: [...new Set(bad)], maybe: [...maybe], lowest: contrast }
}
