// Runs two real local servers and attacks them. The second starts empty, standing in for one that lost its data.
import assert from 'node:assert/strict'
import { spawn } from 'node:child_process'
import { mkdtempSync, readdirSync, readFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { createList, openList } from '../public/store.js'
import { listLink, openBox, readLink } from '../public/secret.js'
import { CLAIM, ITEM, LIST } from '../public/rules.js'
import { finalizeEvent, generateSecretKey } from '../public/vendor/sign.js'

const servers = [8911, 8912].map(port => {
  const dir = mkdtempSync(join(tmpdir(), 'gift-list-'))
  const child = spawn('node_modules/.bin/wrangler', ['dev', '--port', port, '--inspector-port', port + 100, '--persist-to', dir, '--show-interactive-dev-session=false'],
    { stdio: ['ignore', 'pipe', 'pipe'], detached: true, env: { ...process.env, WRANGLER_SEND_METRICS: 'false' } })
  let log = ''
  child.stdout.on('data', d => { log += d }); child.stderr.on('data', d => { log += d })
  return { url: `http://127.0.0.1:${port}`, dir, child, log: () => log }
})
const stop = () => servers.forEach(s => { try { process.kill(-s.child.pid) } catch { /* already stopped */ } })
let done = 0
const check = (name, ok = true) => { assert(ok, name); done++; console.log('ok  ', name) }
const status = async (url, options) => (await fetch(url, options)).status

try {
  await Promise.all(servers.map(async s => {
    for (let i = 0; i < 80; i++) {
      try { await fetch(s.url); return } catch { await new Promise(r => setTimeout(r, 250)) }
    }
    throw new Error('server did not start:\n' + s.log())
  }))
  const [main, spare] = servers
  const device = () => { let kept = []; return { get: () => kept, set: v => { kept = v }, clear: () => { kept = [] } } }
  const friend = async (link, extra) => openList(await readLink(link), { guestKey: generateSecretKey(), server: main.url, ...extra })

  const { info, link } = await createList({ title: 'ZEBRATITLE', look: 'birthday' }, { server: main.url })
  const owner = await openList(info, { server: main.url })
  await owner.load()
  await owner.saveItem({ name: 'ZEBRAMUG', url: 'https://example.com/ZEBRAURL', quantity: 1, exact: true })
  const annCopy = device()
  const ann = await friend(link, { copy: annCopy }), ben = await friend(link)
  let view = await ann.load()
  const mug = view.items[0].id
  check('friends can read the list', view.details.title === 'ZEBRATITLE' && view.items[0].name === 'ZEBRAMUG' && view.items[0].exact)

  // Race
  await Promise.all([ann.claim({ itemId: mug, name: 'ZEBRAANN' }), ben.claim({ itemId: mug, name: 'ZEBRABEN' })])
  const views = await Promise.all([ann, ben, owner].map(l => l.load()))
  const order = v => v.items[0].claims.map(c => `${c.name}${c.secured}`).join()
  check('a race has exactly one winner, and everyone agrees who', new Set(views.map(order)).size === 1 && views[0].items[0].claims.filter(c => c.secured).length === 1)

  // Outsiders and forgeries
  const api = `${main.url}/api/lists/${info.listId}`
  const box = await openBox(info), auth = { Authorization: `Bearer ${box.token}` }
  const post = (events, headers = auth) => status(api, { method: 'POST', headers: { ...headers, 'Content-Type': 'application/json' }, body: JSON.stringify({ events }) })
  const wrong = { Authorization: `Bearer ${'A'.repeat(43)}` }
  check('no link, no reading', await status(api) === 403 && await status(api, { headers: wrong }) === 403)
  const stranger = generateSecretKey()
  const make = (kind, d, key = stranger, extra = []) => finalizeEvent({ kind, created_at: 2e9, tags: [['d', d], ['a', info.listId], ...extra], content: 'x' }, key)
  check('no link, no writing', await post([make(CLAIM, 'x')], wrong) === 403)
  check('a friend cannot edit, rename or delete the list', (await Promise.all([make(ITEM, mug), make(LIST, 'list'), make(LIST, 'list', stranger, [['delete', '1']])].map(e => post([e])))).every(s => s === 400))
  const current = (await (await fetch(api, { headers: auth })).json()).events
  const benClaim = current.filter(e => e.kind === CLAIM)[1]
  check('nobody can undo or change someone else’s claim', await post([{ ...benClaim, created_at: benClaim.created_at + 5 }]) === 400 && await post([{ ...benClaim, content: 'x' }]) === 400)
  check('oversized entries and batches are refused', await post([{ ...make(CLAIM, 'x'), content: 'x'.repeat(7000) }]) === 400 && await post(Array(51).fill(make(CLAIM, 'x'))) === 400)
  check('junk from someone holding only the access code is ignored', await post([make(CLAIM, 'junk')]) === 200 && (await ann.load()).items[0].claims.length === 2)
  check('old versions cannot be replayed', (await (await fetch(api, { method: 'POST', headers: auth, body: JSON.stringify({ events: current }) })).json()).saved === 0)
  check('guessing ids finds nothing', await status(`${main.url}/api/lists/${'0'.repeat(32)}`, { headers: auth }) === 404)

  // A dishonest server
  const realFetch = globalThis.fetch
  const lying = async change => {
    globalThis.fetch = async (...a) => { const r = await realFetch(...a), b = await r.json(); return Response.json(change(b), { status: r.status }) }
    try { return await (await friend(link)).load() } finally { globalThis.fetch = realFetch }
  }
  const swapped = await lying(b => ({ events: b.events.map(e => e.kind === ITEM ? { ...e, content: b.events[0].content } : e) }))
  check('a server that alters or swaps gifts is caught', swapped.items.length === 0)
  const impostor = generateSecretKey()
  const faked = await lying(b => ({ events: [...b.events, finalizeEvent({ kind: ITEM, created_at: 2e9, tags: [['d', 'fake'], ['a', info.listId]], content: 'x' }, impostor)] }))
  check('a server cannot add gifts of its own', faked.items.length === 1)

  // Quick saves and pictures
  await owner.load()
  for (let i = 0; i < 12; i++) await owner.saveItem({ id: mug, name: 'ZEBRAMUG', price: `${i}`, quantity: 1, exact: true })
  check('several saves in one second all count', (await ann.load()).items[0].price === '11')
  check('pictures cannot be stored', await post([make(37575, mug)]) === 400 && await post([make(37575, mug, info.ownerKey)]) === 400)

  // Withdraw, then the server loses everything
  await ann.withdraw(mug)
  view = await ann.load()
  check('changing your mind passes the gift on', view.items[0].claims.map(c => c.name).join() === 'ZEBRABEN' && view.items[0].claims[0].secured === 1)
  const annOnSpare = await friend(link, { copy: annCopy, server: spare.url })
  view = await annOnSpare.load()
  check('a friend’s device restores a list the server lost', view.state === 'ok' && view.items[0].name === 'ZEBRAMUG' && view.items[0].claims.length === 1)
  check('others can then open it with no backup of their own', (await (await friend(link, { server: spare.url })).load()).items.length === 1)

  // Nothing readable on disk
  await new Promise(r => setTimeout(r, 500))
  const files = readdirSync(main.dir, { recursive: true, withFileTypes: true }).filter(f => f.isFile()).map(f => readFileSync(join(f.parentPath, f.name)))
  const all = Buffer.concat(files)
  check('the search really covers the stored list', all.includes(info.listId))
  check('the server’s files contain no titles, gifts, links, names or gift ids', !all.includes('ZEBRA') && ![...current].some(e => e.kind === CLAIM && e.tags[0][1] === mug))
  check('the server’s files contain neither link’s secret', !all.includes(listLink(info).slice(-21)) && !all.includes(box.token))

  // Delete
  await owner.deleteList()
  view = await ann.load()
  check('deleting works, clears backups, and backups cannot bring it back', view.state === 'deleted' && annCopy.get().length === 0 && await post(current) === 410)
  check('a server cannot pretend a list was deleted', await (async () => {
    const kept = device(); kept.set(current)
    globalThis.fetch = async () => Response.json({ deleted: make(LIST, 'list', stranger, [['delete', '1']]) }, { status: 410 })
    try { const v = await (await friend(link, { copy: kept })).load(); return v.state === 'offline' && v.items.length === 1 && kept.get().length > 0 } finally { globalThis.fetch = realFetch }
  })())
  console.log(`PASS: ${done} checks`)
} catch (err) {
  console.error('FAIL', err.message, err.stack); console.error(servers.map(s => s.log().slice(-1500)).join('\n---\n')); process.exitCode = 1
} finally {
  stop(); await new Promise(r => setTimeout(r, 500))
  servers.forEach(s => rmSync(s.dir, { recursive: true, force: true }))
}
process.exit()
