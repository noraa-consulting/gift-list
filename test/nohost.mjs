// Our site is switched off for good. Can people still open, change and share their lists, using the page exactly as it's published?
// Real browsers, the real page at a second address, and our own relay on this computer.
//   node test/nohost.mjs            never contacts anything outside this computer
//   node test/nohost.mjs --public   the same, through the public relays the live site uses (made-up lists only)
import { spawn, spawnSync } from 'node:child_process'
import { createServer } from 'node:http'
import { cpSync, existsSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { extname, join, resolve } from 'node:path'
import assert from 'node:assert/strict'
import { chromium } from 'playwright-core'
import { getPublicKey } from '../public/vendor/sign.js'
import { COPY, HOME, HOST, RELAYS } from '../public/where.js'

const open = process.argv.includes('--public'), site = 'http://localhost:8940', copy = 'http://127.0.0.1:8942/gift-list/', relays = open ? RELAYS : ['ws://localhost:8941']
const dir = mkdtempSync(join(tmpdir(), 'gift-list-nohost-')), at = f => join(dir, f)
for (const f of ['public', 'src', 'relay', 'scripts', 'package.json', 'wrangler.jsonc']) cpSync(f, at(f), { recursive: true })
symlinkSync(resolve('node_modules'), at('node_modules'))
// Only the addresses and waiting times differ from what's published.
const swap = (f, ...pairs) => { let s = readFileSync(at(f), 'utf8'); for (const [a, b] of pairs) { assert(s.includes(a), `${f} has changed: ${a}`); s = s.replace(a, b) } writeFileSync(at(f), s) }
swap('public/where.js', [HOME, site], [COPY, copy], [HOST, getPublicKey(Buffer.from('3'.repeat(64), 'hex'))], [JSON.stringify(RELAYS).replaceAll('"', "'").replaceAll(',', ', '), JSON.stringify(relays)], ['PATIENCE = 15_000, LOOK_EVERY = 20_000', 'PATIENCE = 800, LOOK_EVERY = 700'])
swap('public/_headers', [RELAYS.join(' '), relays.join(' ')])
assert.equal(spawnSync('node', ['scripts/copy-site.mjs', 'copy'], { cwd: dir }).status, 0)

const wrangler = (...args) => spawn(resolve('node_modules/.bin/wrangler'), ['dev', '--show-interactive-dev-session=false', ...args], { cwd: dir, stdio: 'ignore', detached: true, env: { ...process.env, WRANGLER_SEND_METRICS: 'false' } })
const up = async url => { for (let i = 0; i < 160; i++) { try { await fetch(url); return } catch { await new Promise(r => setTimeout(r, 250)) } } throw new Error(`${url} did not start`) }
const kill = child => new Promise(r => { child.once('exit', r); try { process.kill(-child.pid) } catch { r() } })
const startHost = () => wrangler('--port', 8940, '--inspector-port', 9940, '--persist-to', at('host'), '--var', `HOST_KEY:${'3'.repeat(64)}`, 'SEAL_AFTER_MS:300')
const files = createServer((q, a) => {
  const path = new URL(q.url, copy).pathname, name = path.startsWith('/gift-list/') ? path.slice(11) || 'index.html' : '-', file = at(join('copy', name))
  if (!existsSync(file)) { a.writeHead(404); return a.end() }
  a.writeHead(200, { 'Content-Type': { '.js': 'text/javascript', '.css': 'text/css', '.html': 'text/html' }[extname(file)] ?? 'text/plain' }); a.end(readFileSync(file))
}).listen(8942)

let host = startHost(), relay = open ? null : wrangler('-c', 'relay/wrangler.jsonc', '--port', 8941, '--inspector-port', 9941, '--persist-to', at('relay')), browser, done = 0, failed = false
const check = (name, ok) => { assert(ok, name); done++; console.log('ok  ', name) }
try {
  await Promise.all([up(site), relay && up('http://localhost:8941')])
  const own = process.env.CHROMIUM ?? (existsSync(chromium.executablePath()) ? undefined : spawnSync('which', ['chromium']).stdout.toString().trim() || undefined)
  browser = await chromium.launch({ executablePath: own })
  const errors = [], person = async () => {
    const c = await browser.newContext({ acceptDownloads: true }), p = await c.newPage(); p.setDefaultTimeout(20_000); p.met = 0
    p.on('websocket', w => { if (!w.url().includes('/api/room')) p.met++ })
    p.on('pageerror', e => errors.push(e.message)); p.on('console', m => { if (m.type() === 'error' && !/404|410|50\d|ERR_CONNECTION|WebSocket|SaveError: offline|frame-ancestors/.test(m.text())) errors.push(m.text()) })
    return p
  }
  const title = async (p, t) => { await p.fill('#details-form [name=title]', t); await p.click('#details-form button.btn:not([type=button])'); await p.waitForSelector('#gift-form [name=name]') }
  const row = (p, name) => p.locator('#gifts li', { hasText: name })
  const add = async (p, name) => { await p.fill('#gift-form [name=name]', name); await p.click('#gift-form button.btn:not([type=button])'); await row(p, name).waitFor() }
  const pick = async (p, name, who) => { await p.click(`[data-act=get][aria-label*="${name}"]`); await p.fill('dialog [name=who]', who); await p.click('dialog button[value=yes]'); await row(p, name).locator('.is-mine, .unsent').first().waitFor() }
  const says = (p, text) => p.waitForFunction(t => document.body.innerText.includes(t), text)
  const friendsLink = async p => { const l = await p.evaluate(async () => { const s = await import('/secret.js'); return s.listLink(await s.readLink(location.hash)) }); return l }
  const settled = p => p.evaluate(() => navigator.serviceWorker.ready).then(() => p.waitForTimeout(1200))

  const maker = await person(); await maker.goto(site); await title(maker, 'Only strangers'); await add(maker, 'Blue kite'); await add(maker, 'Red scarf')
  const quiet = await friendsLink(maker); await maker.goto(`${site}/#`); await title(maker, 'Friends have it'); await add(maker, 'Teapot'); await add(maker, 'Lamp')
  const shared = await friendsLink(maker); await maker.waitForTimeout(1200); await maker.context().close()
  const stranger = await person(); await stranger.goto(site); await settled(stranger)
  const friend = await person(); await friend.goto(`${site}/${shared}`); await row(friend, 'Teapot').waitFor(); await settled(friend)
  const second = await person(); await second.goto(copy + shared); await row(second, 'Lamp').waitFor()
  check('the second address opens a list while our site is up', await second.isHidden('#banner')); await second.context().close()
  check('nobody has contacted a relay', stranger.met + friend.met === 0)

  await kill(host); host = null
  await friend.reload(); await row(friend, 'Teapot').waitFor(); await stranger.reload(); await says(stranger, 'helping others get their lists back')
  check('with our site gone, open pages start helping and say so', true)
  const anna = await person(); await anna.goto(copy + quiet); await row(anna, 'Blue kite').waitFor()
  check('a new person gets a list back that only strangers held', /Only strangers/.test(await anna.textContent('h1')) && await row(anna, 'Red scarf').count() === 1 && /other people’s devices/.test(await anna.textContent('#banner')))
  await pick(friend, 'Teapot', 'Lena')
  const ben = await person(); await ben.goto(copy + shared); await row(ben, 'Teapot').getByText('Lena').first().waitFor()
  check('a change made after our site went reaches a new person', true)
  await pick(ben, 'Lamp', 'Ben'); await friend.waitForTimeout(500); await friend.evaluate(() => dispatchEvent(new Event('online'))); await friend.reload(); await row(friend, 'Lamp').getByText('Ben').first().waitFor()
  check('and theirs reaches the others', true)

  await ben.click('#file summary'); const [saved] = await Promise.all([ben.waitForEvent('download'), ben.click('#save-file')]), file = at('saved.giftlist'); await saved.saveAs(file)
  for (const p of [anna, ben, friend, stranger]) await p.goto('about:blank')
  const cara = await person(); await cara.goto(copy); await cara.setInputFiles('#have .open-file', file); await row(cara, 'Lamp').getByText('Ben').first().waitFor()
  check('a list opens from a saved file with nobody else around', /Friends have it/.test(await cara.textContent('h1')))
  await cara.goto(`${copy}#`); await cara.waitForSelector('#have .open-file', { state: 'attached' }); writeFileSync(at('bad.giftlist'), '{"type":"gift-list","link":"x"}'); await cara.setInputFiles('#have .open-file', at('bad.giftlist')); await says(cara, 'isn’t a saved gift list')
  check('a damaged file is turned away', true); await cara.context().close()

  host = startHost(); await up(site)
  await ben.goto(copy + shared); await row(ben, 'Lamp').waitFor(); await ben.waitForFunction(() => document.querySelector('#banner').hidden)
  const dan = await person(); await dan.goto(`${site}/${shared}`); await row(dan, 'Teapot').getByText('Lena').first().waitFor(); await row(dan, 'Lamp').getByText('Ben').first().waitFor()
  check('when our site returns, one visitor brings everyone’s changes back', dan.met === 0)
  check('no errors on any page', errors.length === 0 || (console.log(errors), false))
  console.log(`PASS: ${done} checks`)
} catch (err) { failed = true; console.error('FAIL', err); for (const c of browser?.contexts() ?? []) for (const p of c.pages()) console.error(p.url().slice(0, 45), '|', (await p.evaluate(() => document.body?.innerText.slice(0, 260)).catch(() => '')).replaceAll('\n', ' / ')) } finally {
  await browser?.close(); files.close(); await Promise.all([host && kill(host), relay && kill(relay)])
  rmSync(dir, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 })
}
process.exit(failed ? 1 : 0)
