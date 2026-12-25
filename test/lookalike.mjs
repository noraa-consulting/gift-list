// Anyone may run a copy of this site. What could a hostile one do to people's lists on ours?
// A real browser that has a list on our site visits a page at another address that attacks it.
// What can't be tested away: someone who opens their own link on a hostile copy hands that copy their list.
import { spawn, spawnSync } from 'node:child_process'
import { createServer } from 'node:http'
import { existsSync, mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import assert from 'node:assert/strict'
import { chromium } from 'playwright-core'
import { hosting, memoryShelf } from '../public/pieces.js'
import { hostCover, uncover } from '../public/cover.js'
import { isCover } from '../public/record.js'
import { openBox, readLink } from '../public/secret.js'

const ours = 'http://localhost:8950', theirs = 'http://localhost:8951', evil = 'http://127.0.0.1:8952', dir = mkdtempSync(join(tmpdir(), 'gift-list-lookalike-'))
const run = (port, key, more = []) => spawn('node_modules/.bin/wrangler', ['dev', '--port', port, '--inspector-port', port + 100, '--persist-to', join(dir, String(port)), '--show-interactive-dev-session=false', '--var', `HOST_KEY:${key.repeat(64)}`, 'SEAL_AFTER_MS:300', ...more], { stdio: 'ignore', detached: true, env: { ...process.env, WRANGLER_SEND_METRICS: 'false' } })
const up = async url => { for (let i = 0; i < 160; i++) { try { await fetch(url); return } catch { await new Promise(r => setTimeout(r, 250)) } } throw new Error(`${url} did not start`) }
const kill = c => new Promise(r => { c.once('exit', r); try { process.kill(-c.pid) } catch { r() } })
const hosts = [run(8950, '5'), run(8951, '6')], page = createServer((q, a) => { a.writeHead(200, { 'Content-Type': 'text/html' }); a.end('<!doctype html><title>Gift list</title><h1>Totally the real gift list</h1>') }).listen(8952)
let browser, done = 0, failed = false
const check = (name, ok) => { assert(ok, name); done++; console.log('ok  ', name) }
try {
  await Promise.all([up(ours), up(theirs)])
  const own = process.env.CHROMIUM ?? (existsSync(chromium.executablePath()) ? undefined : spawnSync('which', ['chromium']).stdout.toString().trim() || undefined)
  browser = await chromium.launch({ executablePath: own })
  const context = await browser.newContext(), p = await context.newPage()
  await context.routeWebSocket(/^wss:/, ws => ws.close())
  await p.goto(ours); await p.fill('#details-form [name=title]', 'Mine'); await p.click('#details-form button.btn:not([type=button])'); await p.fill('#gift-form [name=name]', 'Kite'); await p.click('#gift-form button.btn:not([type=button])'); await p.waitForSelector('#gifts li h3')
  const info = await readLink(new URL(p.url()).hash), box = await openBox(info); await p.waitForTimeout(1200)

  const attack = await context.newPage(); await attack.goto(evil)
  const got = await attack.evaluate(async ([ours, id, token]) => {
    const tryIt = async f => { try { return await f() } catch { return 'blocked' } }, api = `${ours}/api/lists/${id}`
    return {
      storage: Object.keys(localStorage).length, databases: (await indexedDB.databases()).length, caches: (await caches.keys()).length,
      read: await tryIt(async () => (await fetch(api, { headers: { Authorization: `Bearer ${token}` } })).status),
      pieces: await tryIt(async () => (await fetch(`${ours}/api/pieces`, { method: 'POST', headers: { 'Content-Type': 'text/plain' }, body: '{"have":[],"room":1000000}' })).status),
      room: await new Promise(r => { const w = new WebSocket(`${ours.replace('http', 'ws')}/api/room`); w.onopen = () => r('open'); w.onerror = () => r('blocked') }),
    }
  }, [ours, info.listId, box.token])
  check('another address sees nothing this device keeps for ours', got.storage + got.databases + got.caches === 0)
  check('its page can’t use our server, even with a list’s access code', got.read === 'blocked' && got.pieces === 'blocked')
  check('or listen in where our visitors meet', got.room === 'blocked')
  const from = (path, o = {}) => fetch(ours + path, { ...o, headers: { Origin: evil, ...o.headers } }).then(r => r.status)
  check('and our server refuses such requests, not just the browser', await from('/api/pieces', { method: 'POST', body: '{"have":[],"room":0}' }) === 403 && await from(`/api/lists/${info.listId}`, { headers: { Authorization: `Bearer ${box.token}` } }) === 403)
  await attack.evaluate(url => new Promise(r => { const f = document.createElement('iframe'); f.src = url; f.onload = r; document.body.append(f); setTimeout(r, 3000) }), p.url())
  check('it can’t show our page inside its own', !(await Promise.all(attack.frames().slice(1).map(f => f.evaluate(() => document.body?.innerText ?? '').catch(() => '')))).join().includes('Kite'))

  // A copy with its own server and its own key
  const shelf = memoryShelf(), visitor = hosting({ server: ours, shelf }); await visitor.visit()
  const held = await Promise.all((await shelf.keys('pieces')).map(k => shelf.get('pieces', k))), entries = held.flatMap(s => s.entries)
  check('a copy that collects our pieces can’t open them', entries.length > 0 && entries.every(e => isCover(e) && uncover(e, { host: hostCover('6'.repeat(64)) }) === null))
  const put = (at, segments) => fetch(`${at}/api/pieces`, { method: 'PUT', body: JSON.stringify({ segments }) }).then(r => r.status)
  check('its server can’t pass our pieces off as its own', await put(theirs, held) === 400)
  const other = await context.newPage(); await other.goto(theirs); await other.fill('#details-form [name=title]', 'Bait'); await other.click('#details-form button.btn:not([type=button])'); await other.waitForSelector('#gift-form [name=name]'); await other.waitForTimeout(1200)
  const bait = memoryShelf(); await hosting({ server: theirs, shelf: bait }).visit()
  const fake = await Promise.all((await bait.keys('pieces')).map(k => bait.get('pieces', k)))
  check('and ours refuses pieces made by another server', fake.length > 0 && await put(ours, fake) === 400)
  let lies = 0; const loyal = hosting({ server: theirs, shelf, onLie: () => { lies++ } }); await loyal.visit()
  check('a device that knows our server notices a different one', lies === 1)
  check('our list is untouched', await (async () => { await p.reload(); await p.waitForSelector('#gifts li h3'); return await p.locator('#gifts li').count() === 1 && await p.isHidden('#doubt') })())
  console.log(`PASS: ${done} checks`)
} catch (err) { failed = true; console.error('FAIL', err) } finally {
  await browser?.close(); page.close(); page.closeAllConnections(); await Promise.all(hosts.map(kill)); rmSync(dir, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 })
}
process.exit(failed ? 1 : 0)
