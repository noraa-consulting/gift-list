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
  const errors = [], person = async () => { const c = await browser.newContext(), p = await c.newPage(); p.on('pageerror', e => errors.push(e.message)); p.on('console', m => { if (m.type() === 'error' && !/404|ERR_CONNECTION|WebSocket/.test(m.text())) errors.push(m.text()) }); return p }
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
  await friend.click('.foot summary'); await friend.click('#help'); await friend.waitForTimeout(500)
  check('keeping pieces can be switched off', await holding(friend) === 0)
  await friend.reload(); await friend.waitForSelector('#gifts li h3'); await friend.waitForTimeout(1200)
  check('and it stays off', await holding(friend) === 0)
  check('no errors on any page', errors.length === 0 || (console.log(errors), false))
  console.log(`PASS: ${done} checks`)
} catch (err) { failed = true; console.error('FAIL', err) } finally { await browser?.close(); try { await wipe() } catch { /* already stopped */ } }
process.exit(failed ? 1 : 0)
