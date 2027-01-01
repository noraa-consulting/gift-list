// What every scenario shares: a throwaway copy of the site, the people who use it, and the things people do.
// Nothing here contacts anything outside this computer.
import { copyProject, openBrowser, pause, secondAddress, start } from '../site.mjs'
import { editLink, listLink, openBox, readLink } from '../../public/secret.js'
import { openList } from '../../public/store.js'
import { generateSecretKey, getPublicKey } from '../../public/vendor/sign.js'
import { COPY, HOME, HOST } from '../../public/where.js'

export const site = 'http://localhost:8921', second = 'http://127.0.0.1:8922/gift-list/', watched = 'http://localhost:8923'
const key = '7'.repeat(64)
export { pause }

/* ---------- The site: the real pages and the real security rules, with only addresses and the saving limit changed ---------- */
export async function openSite() {
  const copy = copyProject('scenarios')
  copy.swap('public/where.js', [HOME, site], [COPY, second], [HOST, getPublicKey(Buffer.from(key, 'hex'))])
  copy.allowManySaves()
  secondAddress(copy, second)
  await start(8921, { key, cwd: copy.dir })
  return openBrowser({ args: ['--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream', '--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE localhost, EXCLUDE 127.0.0.1'] }) // even a mistake here can't reach the internet
}

/* ---------- Made-up shops ---------- */
const anyone = { 'access-control-allow-origin': '*' }
const svg = size => ({ contentType: 'image/svg+xml', headers: anyone, body: `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}"><rect width="${size}" height="${size}" fill="#999"/></svg>` })
export const picture = svg(500), dot = svg(1), broken = { status: 404, headers: anyone, body: '' }
export const says = product => ({ contentType: 'application/json', headers: anyone, body: JSON.stringify(product) })

/* ---------- One scenario: its people, its lists and its checks ---------- */
const local = url => { const u = new URL(url); return !/^(http|ws)s?:$/.test(u.protocol) || [site, second, watched].some(a => new URL(a).host === u.host) }
let clipboard = Promise.resolve() // every browser here shares one, so only one scenario may use it at a time

export function scenario(id, { browser, strays }) {
  const results = [], people = []
  const t = {
    id, results, people, strays: () => [...strays],
    // Notes whether something is true, and carries on. A function is asked again until it's true, or time is up.
    async check(name, what, { within = 12_000 } = {}) {
      const end = Date.now() + within
      let ok = false, why = ''
      for (;;) {
        try { ok = !!await (typeof what === 'function' ? what() : what); why = '' } catch (err) { ok = false; why = err.message.split('\n')[0] }
        if (ok || typeof what !== 'function' || Date.now() > end) break
        await pause(50)
      }
      results.push({ name, ok, why })
      return ok
    },
    // For checks that compare: what was found goes in the message.
    same: (name, got, want) => { const [a, b] = [got, want].map(x => JSON.stringify(x)); results.push({ name, ok: a === b, why: a === b ? '' : `expected ${b}, got ${a}` }); return a === b },

    // Someone with their own browser. `shops` answers for outside addresses: { host: answer or request => answer }. Any other outside address counts as a stray.
    async person({ shops = {}, relays = false, worker = false, setup, copying = false, ...options } = {}) {
      const c = await browser.newContext({ serviceWorkers: worker ? 'allow' : 'block', ...(copying && { permissions: ['clipboard-read', 'clipboard-write'] }), ...options })
      c.met = 0; c.asked = []; c.problems = []
      const stray = what => strays.add(`${id}: ${what}`), shopFor = url => shops[new URL(url).host]
      await c.route(url => !local(url.href), async r => {
        const answer = shopFor(r.request().url())
        if (!answer) return r.abort()
        c.asked.push(r.request().url())
        const what = typeof answer === 'function' ? await answer(r.request()) : answer
        await (what ? r.fulfill(what) : r.abort()).catch(() => {}) // the page may have gone
      })
      c.on('request', r => { if (!local(r.url()) && !shopFor(r.url())) stray(r.url()) })
      await c.routeWebSocket(/^wss:/, ws => { c.met++; if (!relays) stray(ws.url()); ws.close() }) // never contact public relays
      c.on('weberror', e => c.problems.push(e.error().message))
      c.on('console', m => { if (/Content Security Policy|Trusted ?(HTML|Script|Types)/.test(m.text())) c.problems.push(m.text()) })
      await c.addInitScript(() => { // remembers every message the page shows, however briefly
        const last = new Map(); window.heard = []
        new MutationObserver(() => { for (const e of document.querySelectorAll('.status, .banner')) { const k = e.id || 'status', now = e.hidden ? '' : e.textContent; if (now !== (last.get(k) ?? '')) { last.set(k, now); if (now) window.heard.push(now) } } })
          .observe(document, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ['hidden'] })
      })
      if (setup) await c.addInitScript(setup)
      people.push(c)
      return t.tab(c)
    },
    async tab(c) { const p = await c.newPage(); p.setDefaultTimeout(12_000); return p },
    async visit(address, options) { const p = await t.person(options); await p.goto(address.startsWith('#') ? `${site}/${address}` : address); return p },

    // The shared starting point. Made without a browser, so it's quick. `maker` and `friend` are open pages.
    async family({ gifts = family, maker = true, friend = true, ...details } = {}) {
      const list = await makeList({ title: 'Family list', ...details, gifts })
      const open = async (who, link) => { if (!who) return null; const p = await t.visit(link, who === true ? {} : who); await heading(p, details.title ?? 'Family list').waitFor(); return p }
      const [m, f] = await Promise.all([open(maker, list.own), open(friend, list.friends)])
      return { list, maker: m, friend: f }
    },
    withClipboard: work => { const run = clipboard.then(work); clipboard = run.catch(() => {}); return run },
  }
  return t
}

/* ---------- Lists made without a browser, using the site's own code ---------- */
export const family = [{ name: 'Kite' }, { name: 'Cups', quantity: 4 }, { name: 'Lamp', exact: true }, { name: 'Teapot', url: 'https://shop.example/teapot' }] // a made-up shop, never contacted
const shelf = () => { let kept = []; return { get: () => kept, set: v => { kept = v; return true } } }
export async function makeList({ gifts = [], ...details }) {
  const ownerKey = generateSecretKey(), info = await readLink(editLink(ownerKey)), waiting = shelf()
  // Made while “away”, then sent all at once.
  const away = await openList(info, { server: 'http://localhost:9', waiting }), now = Date.now() / 1000
  await away.saveDetails({ title: 'A list', when: '', note: '', look: 'general', years: null, ...details })
  for (const [i, g] of gifts.entries()) await away.saveItem({ url: '', price: '', quantity: 1, exact: false, added: now - i, ...g })
  const owner = await openList(info, { server: site, waiting }), made = await owner.load()
  if (made.state !== 'ok' || made.waiting) throw new Error('The list for this scenario could not be made')
  const { token, uncover } = await openBox(info)
  const view = async () => (await owner.load()).items, gift = async name => (await view()).find(i => i.name === name)
  return {
    id: info.listId, info, own: editLink(ownerKey), friends: listLink(info), owner, view, gift, uncover, token,
    // The maker, on another device
    change: async (name, now) => { const { id, url, price, quantity, exact, want, added, noPicture } = await gift(name); await owner.saveItem({ id, name, url, price, quantity, exact, want, added, noPicture, ...now }) },
    // Exactly what the server says, and whether all of it has been sealed
    raw: async () => (await fetch(`${site}/api/lists/${info.listId}`, { headers: { Authorization: `Bearer ${token}` } })).json(),
    async sealed() { for (let i = 0; i < 200; i++) { if ((await this.raw()).places.every(Boolean)) return; await pause(50) } throw new Error('The list was never sealed') },
    // Another friend, on a device we don't look at
    async pick(name, who = '', quantity = 1) { const f = await openList(await readLink(listLink(info)), { guestKey: generateSecretKey(), server: site }); await f.claim({ itemId: (await gift(name)).id, quantity, name: who }); return f },
  }
}

/* ---------- Finding things the way people do ---------- */
export const heading = (p, name) => p.getByRole('heading', { level: 1, name, exact: true })
export const row = (p, gift) => p.locator('#gifts li').filter({ has: p.getByRole('heading', { name: gift, exact: true }) })
export const button = (p, name) => p.getByRole('button', { name })
export const getIt = (p, gift) => p.getByRole('button', { name: `I’m getting this: ${gift}`, exact: true })
export const dropIt = (p, gift) => p.getByRole('button', { name: `I’m not getting this: ${gift}`, exact: true })
export const changeIt = (p, gift) => p.getByRole('button', { name: `Change ${gift}`, exact: true })
export const removeIt = (p, gift) => p.getByRole('button', { name: `Take off the list: ${gift}`, exact: true })
export const dialog = p => p.getByRole('dialog')
export const inDialog = (p, name) => dialog(p).getByRole('button', { name })
export const saveGift = p => p.locator('#gift-form').getByRole('button', { name: 'Save changes' })
export const saveDetails = p => p.locator('#details-form').getByRole('button', { name: 'Save changes' })
export const status = p => p.locator('.status')
export const text = async place => (await place.innerText()).replace(/\s+/g, ' ')
export const reads = (p, words) => p.evaluate(w => document.body.innerText.includes(w), words)
export const heard = p => p.evaluate(() => window.heard)
export const order = p => p.locator('#gifts h3').allTextContents()
export const toMake = p => button(p, 'Make my list')
export const toAdd = p => button(p, 'Add to list')

/* ---------- Doing things ---------- */
export const fields = { title: 'What’s the list for?', when: 'Date (optional)', note: 'A short note (optional)', url: 'Link (optional)', name: 'What would you like?', price: 'Price (optional)', many: 'How many' }
export async function fill(p, what) {
  for (const [k, v] of Object.entries(what)) {
    if (k === 'look') await p.getByRole('radio', { name: v }).check()
    else if (k === 'years') await p.locator('#details-form').getByRole('spinbutton').fill(String(v))
    else if (k === 'exact') await p.getByRole('radio', { name: v ? 'This exact one, please' : 'Something similar is fine' }).check()
    else await p.getByLabel(fields[k]).fill(String(v))
    if (k === 'url') await p.getByLabel(fields.url).blur() // the page fills in the name when someone leaves this box
  }
}
export async function makeByHand(p, details) { await fill(p, details); await toMake(p).click(); await heading(p, details.title).waitFor(); await toAdd(p).waitFor() }
export const submit = async p => { await toAdd(p).click(); await status(p).getByText('Added.').waitFor() } // the form is empty again after this
export const add = async (p, gift) => { await fill(p, gift); await submit(p) }
export async function pick(p, gift, { who, many = 1, wait = true } = {}) {
  await getIt(p, gift).click()
  for (let i = 1; i < many; i++) await inDialog(p, 'One more').click()
  if (who !== undefined) await dialog(p).getByLabel('Your name (optional)').fill(who)
  await inDialog(p, 'I’ll get it').click()
  if (wait) await dropIt(p, gift).waitFor()
}
// What the maker chooses under “Surprises”. `sure` answers the question that comes before something is shown.
export async function choose(p, { see, day, often, tell, sure }) {
  const panel = p.locator('.knowing details'); if (await panel.getAttribute('open') === null) await panel.locator('summary').click()
  if (see !== undefined) await panel.getByRole('radio', { name: see ? 'Show me what’s bought' : 'Keep it a surprise' }).check()
  if (day !== undefined) await panel.getByLabel('Day of the event (optional)').fill(day)
  if (often) await panel.getByRole('radio', { name: often }).check()
  if (tell !== undefined) await panel.getByRole('switch', { name: 'Also send me a notification on this device' }).setChecked(tell)
  await panel.getByRole('button', { name: 'Save' }).click()
  if (sure) await inDialog(p, sure).click()
  // Browsers say a moment later that a box has closed, and only then does the form go back to how it was.
  if (sure === 'Cancel') await panel.locator('[name=show][value=no]:checked').waitFor(); else await status(p).getByText('Saved').waitFor()
}
export const openDetails = p => button(p, 'Change the name, date or look').click()
export async function paste(t, p, field, words) {
  await t.withClipboard(async () => {
    await p.evaluate(w => navigator.clipboard.writeText(w), words)
    const place = p.getByLabel(fields[field]); await place.focus(); await place.selectText(); await p.keyboard.press('ControlOrMeta+V')
    await p.waitForFunction(([f, w]) => [...document.querySelectorAll('input')].some(i => i.labels[0]?.textContent.startsWith(f) && i.value && w.includes(i.value)), [fields[field], words])
  })
}
// Presses a copy button, and gives back what was copied.
export const copied = (t, p, name) => t.withClipboard(async () => {
  await p.evaluate(() => navigator.clipboard.writeText('nothing yet')); await button(p, name).click()
  await p.waitForFunction(async () => await navigator.clipboard.readText() !== 'nothing yet')
  return p.evaluate(() => navigator.clipboard.readText())
})
// Pages look for news every 20 seconds, and when the browser says it's back online. This sends that signal, and waits for the server's answer.
export async function news(p) { await Promise.all([p.waitForResponse(r => r.url().includes('/api/lists/') && r.request().method() === 'GET'), p.evaluate(() => { dispatchEvent(new Event('online')) })]) }
// Waits for the page to say how a save went, whatever it says.
export const answered = p => p.waitForFunction(() => { const s = document.querySelector('.status').textContent; return s && s !== 'Saving…' })
export const saves = '**/api/lists/*'
// Steps in between a page and the server. `POST` and `GET` say what to do with each; anything else goes through.
// A list that grows with every save a page tries to send
export const savesFrom = p => { const sent = []; p.on('request', r => { if (r.method() === 'POST' && r.url().includes('/api/lists/')) sent.push(r.url()) }); return sent }
export const between = (p, { POST, GET }) => p.route(saves, r => { const what = { POST, GET }[r.request().method()]; return what ? what(r) : r.continue() })
export const gate = () => { let open; const g = new Promise(r => { open = r }); g.open = open; return g }

/* ---------- Where the keyboard is ---------- */
export const focus = p => p.evaluate(() => {
  const e = document.activeElement, r = e.getBoundingClientRect(), clean = s => (s ?? '').trim().replace(/\s+/g, ' ').slice(0, 60)
  const ring = [e, e.closest('label')].some(x => { const s = x && getComputedStyle(x); return s && s.outlineStyle !== 'none' && parseFloat(s.outlineWidth) >= 2 })
  return {
    tag: e.tagName, name: clean(e.getAttribute('aria-label') ?? e.labels?.[0]?.innerText ?? e.innerText), gift: e.closest('[data-gift]')?.querySelector('h3').textContent ?? '',
    form: e.closest('form')?.id ?? '', inDialog: !!e.closest('dialog'), ring, usable: !e.matches(':disabled'), onScreen: r.width > 0 && r.bottom > 0 && r.top < innerHeight,
  }
})
// Presses Tab until the keyboard reaches something, and gives back every stop on the way.
export async function tabTo(p, wanted, { most = 80, key = 'Tab' } = {}) {
  const stops = []
  for (let i = 0; i < most; i++) { await p.keyboard.press(key); const f = await focus(p); stops.push(f); if (f.name.startsWith(wanted)) return stops }
  throw new Error(`Tab never reached “${wanted}”. It went: ${stops.map(s => s.name || s.tag).join(' > ')}`)
}
// The way back to the start page that every page has at its foot
export async function home(p) { await p.locator('.foot').getByRole('link', { name: 'Make a gift list' }).click(); await toMake(p).waitFor() }
