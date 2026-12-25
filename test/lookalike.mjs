// Anyone may run a copy of this site. What could a hostile one do to people's lists on ours?
// A real browser that has a list on our site visits a page at another address that attacks it.
// What can't be tested away: someone who opens their own link on a hostile copy hands that copy their list.
import { noRelays, openBrowser, servePage, start, suite } from './site.mjs'
import { hosting, memoryShelf } from '../public/pieces.js'
import { hostCover, uncover } from '../public/cover.js'
import { isCover } from '../public/record.js'
import { openBox, readLink } from '../public/secret.js'

const ours = 'http://localhost:8950', theirs = 'http://localhost:8951', evil = 'http://127.0.0.1:8952'
const pieces = async shelf => Promise.all((await shelf.keys('pieces')).map(k => shelf.get('pieces', k)))
await suite(async check => {
  servePage(8952, '127.0.0.1', (q, a) => { a.writeHead(200, { 'Content-Type': 'text/html' }); a.end('<!doctype html><title>Gift list</title><h1>Totally the real gift list</h1>') })
  await Promise.all([start(8950, { key: '5'.repeat(64) }), start(8951, { key: '6'.repeat(64) })])
  const browser = await openBrowser()
  const context = await browser.newContext(), p = await context.newPage()
  await noRelays(context)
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
  check('it can’t show our page inside its own', attack.frames().slice(1).map(f => f.url()).join() === 'chrome-error://chromewebdata/') // the browser shows its own error there instead

  // A copy with its own server and its own key
  const shelf = memoryShelf(), visitor = hosting({ server: ours, shelf }); await visitor.visit()
  const held = await pieces(shelf), entries = held.flatMap(s => s.entries)
  check('a copy that collects our pieces can’t open them', entries.length > 0 && entries.every(e => isCover(e) && uncover(e, { host: hostCover('6'.repeat(64)) }) === null))
  const put = (at, segments) => fetch(`${at}/api/pieces`, { method: 'PUT', body: JSON.stringify({ segments }) }).then(r => r.status)
  check('its server can’t pass our pieces off as its own', await put(theirs, held) === 400)
  const other = await context.newPage(); await other.goto(theirs); await other.fill('#details-form [name=title]', 'Bait'); await other.click('#details-form button.btn:not([type=button])'); await other.waitForSelector('#gift-form [name=name]'); await other.waitForTimeout(1200)
  const bait = memoryShelf(); await hosting({ server: theirs, shelf: bait }).visit()
  const fake = await pieces(bait)
  check('and ours refuses pieces made by another server', fake.length > 0 && await put(ours, fake) === 400)
  let lies = 0; const loyal = hosting({ server: theirs, shelf, onLie: () => { lies++ } }); await loyal.visit()
  check('a device that knows our server notices a different one', lies === 1)
  check('our list is untouched', await (async () => { await p.reload(); await p.waitForSelector('#gifts li h3'); return await p.locator('#gifts li').count() === 1 && await p.isHidden('#doubt') })())
})
