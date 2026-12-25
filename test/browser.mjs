// Real browsers, a real host, and a wipe. Strangers visit, the host loses everything, a stranger comes back, and the list returns.
import { spawn, spawnSync } from 'node:child_process'
import { existsSync, mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import assert from 'node:assert/strict'
import { chromium } from 'playwright-core'
const port = 8916, site = `http://localhost:${port}`
let dir, server, browser, done = 0, failed = false
const check = (name, ok) => { assert(ok, name); done++; console.log('ok  ', name) }
async function start() {
  dir = mkdtempSync(join(tmpdir(), 'gift-list-browser-'))
  server = spawn('node_modules/.bin/wrangler', ['dev', '--port', port, '--inspector-port', port + 100, '--persist-to', dir, '--show-interactive-dev-session=false', '--var', `HOST_KEY:${'2'.repeat(64)}`, 'SEAL_AFTER_MS:300'], { stdio: 'ignore', detached: true, env: { ...process.env, WRANGLER_SEND_METRICS: 'false' } })
  for (let i = 0; ; i++) { try { if ((await fetch(site)).ok) return } catch { /* not up yet */ } if (i > 160) throw new Error('The test server did not start'); await new Promise(r => setTimeout(r, 250)) }
}
async function wipe() { const s = server; await new Promise(r => { s.once('exit', r); process.kill(-s.pid) }); rmSync(dir, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 }) }
try {
  await start()
  const own = process.env.CHROMIUM ?? (existsSync(chromium.executablePath()) ? undefined : spawnSync('which', ['chromium']).stdout.toString().trim() || undefined)
  browser = await chromium.launch({ executablePath: own })
  const errors = [], person = async () => { const c = await browser.newContext(); await c.routeWebSocket(/^wss:/, ws => ws.close()) // never contact public relays
    const p = await c.newPage(); p.on('pageerror', e => errors.push(e.message)); p.on('console', m => { if (m.type() === 'error' && !/404|410|ERR_CONNECTION|ERR_INTERNET|WebSocket|SaveError: offline/.test(m.text())) errors.push(m.text()) }); return p }
  const maker = await person(), stranger = await person()
  await maker.goto(site)
  await maker.fill('#details-form [name=title]', 'Robin’s birthday'); await maker.click('#details-form button.btn:not([type=button])')
  await maker.waitForSelector('#gift-form [name=name]'); await maker.fill('#gift-form [name=name]', 'A blue kite'); await maker.click('#gift-form button.btn:not([type=button])')
  await maker.waitForSelector('#gifts li h3')
  const link = maker.url()
  await maker.waitForTimeout(1200)
  const holding = p => p.evaluate(() => new Promise(r => { const o = indexedDB.open('gift-pieces'); o.onsuccess = () => { const q = o.result.transaction('pieces').objectStore('pieces').getAllKeys(); q.onsuccess = () => { r(q.result.length); o.result.close() } } }))
  await stranger.goto(site); await stranger.waitForTimeout(1500)
  check('a visitor who only sees the start page keeps pieces', await holding(stranger) > 0)
  await maker.context().close() // the only device that ever opened the list is gone for good
  await wipe(); await start()
  const early = await person(); await early.goto(link); await early.waitForSelector('h1')
  check('right after the wipe, the list is gone', /can’t be found/.test(await early.textContent('h1')))
  await stranger.reload(); await stranger.waitForTimeout(1500)
  const friend = await person(); await friend.goto(link); await friend.waitForSelector('#gifts li h3', { timeout: 8000 })
  check('a stranger’s visit brought it back for a friend with the link', /Robin/.test(await friend.textContent('h1')) && /blue kite/.test(await friend.textContent('#gifts')) && await friend.isHidden('#doubt'))
  await friend.click('.about summary'); await friend.click('#help'); await friend.waitForTimeout(500)
  check('keeping pieces can be switched off', await holding(friend) === 0)
  await friend.reload(); await friend.waitForSelector('#gifts li h3'); await friend.waitForTimeout(1200)
  check('and it stays off', await holding(friend) === 0)

  await friend.click('.foot-links a[href="#nerds"]'); await friend.waitForFunction(() => /Fewer than 10/.test(document.querySelector('#numbers')?.textContent) && /[0-9a-f]{64}/.test(document.querySelector('#here')?.textContent))
  await friend.goBack(); await friend.waitForSelector('#gifts li h3'); check('the footer leads to the page for nerds, and back', true)

  // Without internet, and with an old copy of the site
  const ona = await person(), sam = await person(), lena = await person(), offline = (p, yes) => p.context().setOffline(yes)
  const add = async (p, name) => { await p.fill('#gift-form [name=name]', name); await p.click('#gift-form button.btn:not([type=button])') }
  const pick = async (p, name, who) => { await p.click(`[data-act=get][aria-label*="${name}"]`); await p.fill('dialog [name=who]', who); await p.click('dialog button[value=yes]') }
  const row = (p, name) => p.locator('#gifts li', { hasText: name }), says = (p, text) => p.waitForFunction(t => document.body.innerText.includes(t), text, { timeout: 8000 })
  await ona.goto(site); await ona.evaluate(() => navigator.serviceWorker.ready)
  await ona.fill('#details-form [name=title]', 'Away'); await ona.click('#details-form button.btn:not([type=button])')
  await ona.waitForSelector('#gift-form [name=name]'); await add(ona, 'Teapot'); await row(ona, 'Teapot').waitFor()
  const away = ona.url()
  for (const p of [sam, lena]) { await p.goto(away); await p.evaluate(() => navigator.serviceWorker.ready); await row(p, 'Teapot').waitFor() }
  await offline(ona, true); await ona.reload(); await row(ona, 'Teapot').waitFor()
  check('a list opens without internet', await ona.isVisible('#banner'))
  await add(ona, 'Lamp'); await row(ona, 'Lamp').locator('.unsent').waitFor(); await ona.reload(); await row(ona, 'Lamp').locator('.unsent').waitFor()
  check('a gift added without internet is still there after a reload', /not sent yet/.test(await ona.textContent('#banner')))
  await sam.reload(); await row(sam, 'Teapot').waitFor()
  check('and others don’t see it yet', await row(sam, 'Lamp').count() === 0)
  await offline(ona, false); await says(ona, 'Your changes have been sent.'); await sam.reload(); await row(sam, 'Lamp').waitFor()
  check('it’s sent by itself when the internet comes back', await ona.isHidden('#banner') && await ona.locator('.unsent').count() === 0)
  await offline(sam, true); await pick(sam, 'Teapot', 'Sam'); await row(sam, 'Teapot').locator('.unsent').waitFor()
  await lena.reload(); await pick(lena, 'Teapot', 'Lena'); await says(lena, 'You’re getting this.')
  await offline(sam, false); await says(sam, 'Someone else got to “Teapot” before your choice was sent.')
  check('if someone else picked it meanwhile, they keep it and you’re told', await row(sam, 'Teapot').locator('.beaten').count() === 1)
  await offline(ona, true); await ona.goto(site + '/#'); await ona.fill('#details-form [name=title]', 'Made on a train'); await ona.click('#details-form button.btn:not([type=button])')
  await says(ona, 'nobody else can open this list'); await add(ona, 'Scarf'); await row(ona, 'Scarf').waitFor(); const train = ona.url()
  await ona.goto(site + '/#'); await says(ona, 'Has changes that aren’t sent yet')
  await offline(ona, false); await ona.waitForFunction(() => !document.body.innerText.includes('aren’t sent yet'), null, { timeout: 8000 })
  await lena.goto(train); await row(lena, 'Scarf').waitFor()
  check('a list made without internet is sent later, even from the start page', /train/.test(await lena.textContent('h1')))
  await offline(ona, true); await ona.goto(train); await ona.waitForSelector('#delete', { state: 'attached' }); await ona.click('summary:has-text("Close this list")'); await ona.click('#delete'); await ona.click('dialog button[value=yes]')
  await says(ona, 'Check your internet connection')
  check('closing a list never waits: without internet it doesn’t happen', await row(ona, 'Scarf').count() === 1 && await ona.isHidden('#banner') === false && await ona.locator('.unsent').count() === 0)
  await lena.evaluate(async () => { const c = await caches.open('gift-list-site'); for (const f of ['/', '/app.js']) await c.put(f, new Response('old')) })
  await lena.reload(); await row(lena, 'Scarf').waitFor(); await lena.waitForTimeout(300)
  check('people who are online get the newest site, not the copy on their device', await lena.evaluate(async () => { const c = await caches.open('gift-list-site'); return (await Promise.all(['/', '/app.js'].map(async f => (await (await c.match(f)).text()) !== 'old'))).every(Boolean) }))
  check('no errors on any page', errors.length === 0 || (console.log(errors), false))
  console.log(`PASS: ${done} checks`)
} catch (err) { failed = true; console.error('FAIL', err) } finally { await browser?.close(); try { await wipe() } catch { /* already stopped */ } }
process.exit(failed ? 1 : 0)
