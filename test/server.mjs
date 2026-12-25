// Runs two real local servers and attacks them. The second starts empty, standing in for one that lost its data.
import assert from 'node:assert/strict'
import { spawn } from 'node:child_process'
import { mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { createList, openList } from '../public/store.js'
import { editLink, listLink, openBox, readLink } from '../public/secret.js'
import { CLAIM, ITEM, LIST } from '../public/rules.js'
import { hosting, memoryShelf } from '../public/pieces.js'
import { isCover, isGone, leaf, listOf, proofs, readReceipt, readSeal, receiptFor, sealUp } from '../public/record.js'
import { finalizeEvent, generateSecretKey, getPublicKey } from '../public/vendor/sign.js'

const hostKey = Buffer.from(generateSecretKey()).toString('hex')
const servers = []
function start(port, dir = mkdtempSync(join(tmpdir(), 'gift-list-')), config = 'wrangler.jsonc') {
  const child = spawn('node_modules/.bin/wrangler', ['dev', '--config', config, '--port', port, '--inspector-port', port + 100, '--persist-to', dir, '--show-interactive-dev-session=false', '--var', `HOST_KEY:${hostKey}`, 'SEAL_AFTER_MS:300'],
    { stdio: ['ignore', 'pipe', 'pipe'], detached: true, env: { ...process.env, WRANGLER_SEND_METRICS: 'false' } })
  let log = ''
  child.stdout.on('data', d => { log += d }); child.stderr.on('data', d => { log += d })
  const s = { url: `http://127.0.0.1:${port}`, dir, child, log: () => log }
  servers.push(s)
  return s
}
const halt = s => new Promise(r => { if (s.child.exitCode !== null || s.child.signalCode) return r(); s.child.once('exit', r); try { process.kill(-s.child.pid) } catch { r() } })
async function up(s) {
  for (let i = 0; i < 160; i++) { try { await fetch(s.url); return s } catch { await new Promise(r => setTimeout(r, 250)) } }
  throw new Error('server did not start:\n' + s.log())
}
const pause = ms => new Promise(r => setTimeout(r, ms))
let done = 0
const check = (name, ok = true) => { assert(ok, name); done++; console.log('ok  ', name) }
const status = async (url, options) => (await fetch(url, options)).status

try {
  // The second starts empty but has the same key, standing in for a host that lost its storage. The third runs the old version.
  const oldConfig = join(mkdtempSync(join(tmpdir(), 'gift-list-old-')), 'wrangler.json')
  writeFileSync(oldConfig, JSON.stringify({ name: 'gift-list', main: resolve('test/before-shared-record.js'), compatibility_date: '2026-12-01', durable_objects: { bindings: [{ name: 'LISTS', class_name: 'GiftList' }] }, migrations: [{ tag: 'v1', new_sqlite_classes: ['GiftList'] }], ratelimits: [{ name: 'WRITES', namespace_id: '1001', simple: { limit: 100, period: 60 } }] }))
  const [main, spare, old] = await Promise.all([start(8911), start(8912), start(8914, undefined, oldConfig)].map(up))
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
  const plain = b => b.events.map(box.uncover) // sealed entries come covered
  const current = plain(await (await fetch(api, { headers: auth })).json())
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
  const swapped = await lying(b => ({ events: plain(b).map(e => e.kind === ITEM ? { ...e, content: plain(b)[0].content } : e) }))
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

  // The shared record: strangers hold sealed pieces of everyone's lists
  const visitor = (url = main.url, extra) => { const v = { shelf: memoryShelf(), lies: 0 }; v.pieces = hosting({ server: url, shelf: v.shelf, onLie: () => { v.lies++ }, ...extra }); return v }
  const party = await createList({ title: 'ZEBRAPARTY' }, { server: main.url }), host = await openList(party.info, { server: main.url })
  await host.saveItem({ id: 'kite', name: 'ZEBRAKITE', quantity: 1 })
  const cat = await friend(party.link), dan = await friend(party.link)
  await cat.claim({ itemId: 'kite', name: 'cat' }); await dan.claim({ itemId: 'kite', name: 'dan' })
  await pause(1500) // long enough for the waiting entries to be sealed
  const partyApi = `/api/lists/${party.info.listId}`, partyAuth = { headers: { Authorization: `Bearer ${(await openBox(party.info)).token}` } }
  const answer = await (await fetch(main.url + partyApi, partyAuth)).json()
  check('every entry gets a proven place in the record', answer.places.every(Boolean) && Object.keys(answer.seals).length >= 1)
  const stranger1 = visitor(), stranger2 = visitor()
  await stranger1.pieces.visit(); await stranger2.pieces.visit()
  check('a stranger’s device takes on pieces it can’t read', stranger1.pieces.holding.pieces > 0 && !JSON.stringify(await Promise.all((await stranger1.shelf.keys('pieces')).map(k => stranger1.shelf.get('pieces', k)))).includes('ZEBRA'))
  check('an honest host passes every check', await stranger1.pieces.check(answer) && stranger1.lies === 0)

  // What strangers can see
  const held = (await Promise.all((await stranger1.shelf.keys('pieces')).map(k => stranger1.shelf.get('pieces', k)))).flatMap(p => p.entries).filter(e => listOf(e) === party.info.listId)
  check('strangers hold entries of one size, without their type or time', held.length === 4 && held.every(e => isCover(e) && Object.keys(e).sort().join() === 'b,l') && new Set(held.map(e => e.b.length)).size === 1)
  const partyBox = await openBox(party.info), wrongBox = await openBox(info)
  check('only the list’s link opens them', held.every(e => partyBox.uncover(e)?.sig && wrongBox.uncover(e) === null))

  // Order while there's no host
  const { together } = await import('../public/meet.js'), theirs = await stranger1.pieces.partsOf(party.info.listId), honest = [{ parts: theirs }]
  const right = together(honest, party.info.listId, { open: partyBox.uncover, host: answer.host }).ordered.map(e => e.id)
  const flipped = [...held].reverse(), forgedSeal = sealUp(flipped, { epoch: '000000000-00000000', number: 0, before: '', start: 0 }, generateSecretKey()), paths = proofs(flipped)
  const cheat = { parts: [{ seal: forgedSeal, entries: flipped.map((e, i) => ({ e, i, path: paths[i] })) }] }
  check('nobody can seal entries themselves to change who was first', right.length === 4 && together([cheat, ...honest], party.info.listId, { open: partyBox.uncover, host: answer.host }).ordered.map(e => e.id).join() === right.join())

  // Answers from other people's devices while there's no host
  const { readAnswer } = await import('../public/away.js'), { pack, unpack } = await import('../public/meet.js'), how = { box: partyBox, host: answer.host }
  const entries = held.map(partyBox.uncover), bad = entries.map((e, i) => (i ? { ...e, content: 'damaged' } : e)), send = async a => unpack(party.info.listId, await pack(party.info.listId, a))
  const goodOne = await readAnswer(party.info.listId, await send({ backup: await partyBox.share({ ordered: entries.slice(0, 3), loose: entries.slice(3) }) }), how)
  const badOne = await readAnswer(party.info.listId, await send({ backup: await partyBox.share({ ordered: [...bad, null, 5, {}], loose: bad }) }), how)
  const merged = together([badOne, goodOne], party.info.listId, { open: partyBox.uncover, host: answer.host })
  check('damaged copies can’t push out real entries', goodOne.title && badOne.ordered.length === 1 && [...merged.ordered, ...merged.loose].length === 4 && [...merged.ordered, ...merged.loose].every(e => e.content !== 'damaged'))
  const overheard = await send({ backup: await partyBox.share({ ordered: entries, loose: [] }) })
  check('someone who only knows a list’s id can’t open a backup meant for people with the link', !!overheard.backup && await readAnswer(party.info.listId, overheard, { box: wrongBox, host: answer.host }) === null)
  const huge = await pack(party.info.listId, { parts: Array.from({ length: 1200 }, () => ({ ...theirs[0], pad: 'x'.repeat(2500) })), backup: 'b'.repeat(500_000) }), fits = await unpack(party.info.listId, huge)
  check('a very large list still gets an answer that fits', huge.length <= 60 * 40_000 && fits.parts.length > 100 && fits.backup.length === 500_000)
  const fakeClosing = { ...entries.find(e => e.kind === LIST), tags: [['d', 'list'], ['a', party.info.listId], ['delete', '1']], created_at: 4e9 }, fromFile = { all: [...entries, fakeClosing, null], get() { return this.all }, set(v) { this.all = v; return true } }
  const opened = await (await friend(party.link, { server: 'http://127.0.0.1:1', copy: fromFile })).load()
  check('a tampered saved file can’t close a list or break the page', opened.state === 'offline' && opened.items[0]?.name === 'ZEBRAKITE' && fromFile.get().length > 0)

  // Receipts
  const slips = [], tray2 = { get: () => slips, set: v => { slips.splice(0, slips.length, ...v) } }, fay = await friend(party.link, { receipts: tray2 }), hostId = answer.host
  await fay.load(); await fay.claim({ itemId: 'kite', name: 'fay' })
  const slip = slips[0], promised = readReceipt(slip?.receipt, hostId)
  check('every save gets a signed receipt with its place in line', slips.length === 1 && promised?.entry === slip.id && Number.isInteger(promised.place))
  const cover = body => ({ ...body, raw: body.events, inside: body.events.map(partyBox.uncover) }), now = async () => cover(await (await fetch(main.url + partyApi, partyAuth)).json())
  const early = await now(), judge = async (a, r) => { const v = visitor(); return await v.pieces.check(a, r) && !v.lies }
  check('it holds before the entry is sealed', early.inside.some(e => e.id === slip.id) && await judge(early, slips))
  await pause(1500); const late = await now(), n = late.inside.findIndex(e => e.id === slip.id), sealed = readSeal(late.seals[late.places[n]?.in], hostId)
  check('and after, in exactly the promised place', sealed.start + late.places[n].i === promised.place && await judge(late, slips))
  const less = (a, i) => ({ ...a, raw: a.raw.toSpliced(i, 1), inside: a.inside.toSpliced(i, 1), places: a.places.toSpliced(i, 1) })
  check('a host that leaves out a change it signed for is caught', !await judge(less(late, n), slips) && await judge(less(late, n), []))
  const other = { ...slip, receipt: receiptFor(slip.id, { epoch: promised.epoch, place: promised.place + 1 }, Buffer.from(hostKey, 'hex')) }
  check('so is one that seals it in a different place', !await judge(late, [other]))
  check('a host that says it lost everything isn’t called a liar', await judge({ ...less(late, n), epoch: '000000000-00000000' }, slips))
  check('a receipt someone else signed counts for nothing', await judge(less(late, n), [{ ...slip, receipt: receiptFor(slip.id, promised, generateSecretKey()) }]))
  await fay.withdraw('kite'); check('a newer change replaces the old receipt', slips.length === 1 && slips[0].id !== slip.id && await judge(await now(), slips))

  // The host misbehaves
  const moved = structuredClone(answer); moved.events.push(moved.events.splice(-2, 1)[0]); moved.places.push(moved.places.splice(-2, 1)[0])
  const v1 = visitor(); check('changing who was first is caught', !await v1.pieces.check(moved) && v1.lies === 1)
  const mislabelled = structuredClone(answer); [mislabelled.places[2], mislabelled.places[3]] = [mislabelled.places[3], mislabelled.places[2]]
  const v2 = visitor(); check('a false place in the record is caught', !await v2.pieces.check(mislabelled) && v2.lies === 1)
  const name = (await stranger1.shelf.keys('pieces'))[0], real = await stranger1.shelf.get('pieces', name), says = readSeal(real.seal, answer.host)
  const rewritten = sealUp([...real.entries].reverse(), { ...says, before: 'x' }, Buffer.from(hostKey, 'hex'))
  stranger1.pieces.start(); await pause(800)
  const gossip = new WebSocket(main.url.replace('http', 'ws') + '/api/room'); await new Promise(r => { gossip.onopen = r })
  gossip.send(JSON.stringify({ t: 'head', seal: rewritten })); await pause(800); gossip.close()
  check('visitors comparing notes catch a host that rewrote history', stranger1.lies === 1)
  check('a different host’s key is not trusted', !await stranger2.pieces.check({ ...answer, host: getPublicKey(generateSecretKey()) }))

  // Forged and damaged pieces
  const put = segments => status(`${spare.url}/api/pieces`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ segments }) })
  const damaged = structuredClone(real); damaged.entries[0].b = `AAAA${damaged.entries[0].b.slice(4)}`
  const forged = { entries: real.entries, seal: sealUp(real.entries, says, generateSecretKey()) }
  check('one bad piece means nothing in the same delivery is stored', await put([real, damaged]) === 400 && await status(spare.url + partyApi, partyAuth) === 404)
  const flood = await fetch(`${main.url}/api/pieces`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ have: Array(20).fill([says.epoch, Array(15_000).fill(says.number)]), room: 0 }), signal: AbortSignal.timeout(3000) }).then(r => r.status, () => 0)
  check('claiming to hold the same piece over and over doesn’t hold up the host', flood === 200)
  check('damaged and forged pieces are refused', await put([damaged]) === 400 && await put([forged]) === 400 && await put([{ entries: real.entries.slice(1), seal: real.seal }]) === 400)

  // The host has lost everything, and nobody who opened the list is around: only strangers
  check('the wiped host knows nothing of the list', await status(spare.url + partyApi, partyAuth) === 404)
  const back = await hosting({ server: spare.url, shelf: stranger2.shelf }).visit()
  const eve = await friend(party.link, { server: spare.url }), rebuilt = await eve.load()
  check('a stranger’s pieces rebuild it, in the same order', back.restored > 0 && rebuilt.state === 'ok' && rebuilt.details.title === 'ZEBRAPARTY' && rebuilt.items[0].claims.map(c => c.name + c.secured).join() === 'cat1,dan0')
  check('the rebuilt host still only lets in people with the link', await status(spare.url + partyApi, { headers: wrong }) === 403)
  await eve.claim({ itemId: 'kite', name: 'eve' })
  check('and it carries on, with new changes after the old ones', (await eve.load()).items[0].claims.map(c => c.name).join() === 'cat,dan,eve')
  await pause(1000)
  const checker = visitor(spare.url); check('the rebuilt record passes every check too', await checker.pieces.check(await (await fetch(spare.url + partyApi, partyAuth)).json()) && checker.lies === 0)

  // The host's storage is down, so visitors ask each other
  const reader = visitor(); reader.pieces.start()
  globalThis.fetch = async (url, o) => (String(url).includes('/api/lists/') ? new Response('{}', { status: 503 }) : realFetch(url, o))
  const helped = await (await friend(party.link, { others: { ask: async id => ({ ordered: await reader.pieces.ask(id), loose: [] }), check: reader.pieces.check } })).load(); globalThis.fetch = realFetch
  check('with the host down, visitors can still get a list from each other', helped.state === 'offline' && helped.items[0]?.name === 'ZEBRAKITE' && helped.items[0].claims.map(c => c.name).join() === 'cat,dan')
  reader.pieces.leave()
  const small = visitor(main.url, { hold: 2000 }); await small.pieces.visit(); await small.pieces.visit()
  check('a device never keeps more than its share', small.pieces.holding.bytes <= 2000)
  stranger1.pieces.leave(); await stranger1.pieces.stop(); check('someone can stop keeping pieces', stranger1.pieces.holding.pieces === 0 && !(await stranger1.shelf.keys('pieces')).length)

  // Lists made before the shared record
  const oldKey = generateSecretKey(), oldInfo = await readLink(editLink(oldKey)), oldBox = await openBox(oldInfo)
  const oldEvent = async (kind, d, value, key = oldKey, at = 1.8e9) => finalizeEvent({ kind, created_at: at, tags: [['d', d], ['a', oldInfo.listId]], content: await oldBox.lock(value, { kind, pubkey: getPublicKey(key), d }) }, key)
  const f1 = generateSecretKey(), f2 = generateSecretKey(), place = await oldBox.hideId('lamp')
  const oldApi = `/api/lists/${oldInfo.listId}`, oldAuth = { Authorization: `Bearer ${oldBox.token}`, 'Content-Type': 'application/json' }
  const made = await status(old.url + oldApi, { method: 'POST', headers: oldAuth, body: JSON.stringify({ events: [await oldEvent(LIST, 'list', { title: 'ZEBRAOLD' }), await oldEvent(ITEM, 'lamp', { name: 'Lamp', quantity: 1 }), await oldEvent(CLAIM, place, { itemId: 'lamp', quantity: 1, name: 'second' }, f2, 1.8e9 + 9), await oldEvent(CLAIM, place, { itemId: 'lamp', quantity: 1, name: 'later' }, f1, 1.8e9)] }) })
  await pause(500); await halt(old)
  const upgraded = await up(start(8915, old.dir)), oldLink = listLink(oldInfo)
  check('a list’s access still needs the link after the move', made === 200 && await status(upgraded.url + oldApi, { headers: wrong }) === 403)
  view = await (await friend(oldLink, { server: upgraded.url })).load()
  check('a list from the old version is carried over with its order', view.state === 'ok' && view.details.title === 'ZEBRAOLD' && view.items[0].claims.map(c => c.name).join() === 'second,later')
  const loneKey = generateSecretKey(), lone = await readLink(editLink(loneKey)), loneBox = await openBox(lone), loneApi = `${upgraded.url}/api/lists/${lone.listId}`
  const loneTitle = finalizeEvent({ kind: LIST, created_at: 1.8e9, tags: [['d', 'list'], ['a', lone.listId]], content: await loneBox.lock({ title: 'ZEBRALONE' }, { kind: LIST, pubkey: getPublicKey(loneKey), d: 'list' }) }, loneKey)
  await status(loneApi, { method: 'POST', headers: { Authorization: `Bearer ${'x'.repeat(43)}`, 'Content-Type': 'application/json' }, body: JSON.stringify({ events: [loneTitle] }) }); await pause(1500)
  const loneView = await (await friend(listLink(lone), { server: upgraded.url })).load()
  check('a stranger’s access code can’t lock people out of a list that has none yet', loneView.state === 'ok' && loneView.details.title === 'ZEBRALONE')
  const oldOwner = await openList(oldInfo, { server: upgraded.url }); await oldOwner.load()
  check('its owner’s device adds the signed access code', (await (await fetch(upgraded.url + oldApi, { headers: oldAuth })).json()).events.map(oldBox.uncover).some(e => e.kind === LIST && e.tags[2]?.[0] === 't'))
  await oldOwner.deleteList()
  check('and it can be closed', (await (await friend(oldLink, { server: upgraded.url })).load()).state === 'deleted')

  // The page for nerds
  const totals = await (await fetch(`${main.url}/api/numbers`)).json()
  check('the site’s numbers are rounded totals and nothing else', Object.keys(totals).sort().join() === 'bytes,changes,closed,copies,day,epochs,lists,segments' && totals.lists % 10 === 0 && totals.changes % 100 === 0 && totals.segments > 0)
  await (await friend(link)).load(); await owner.saveItem({ name: 'Extra', quantity: 1 }); await pause(800)
  check('and stay the same all day', JSON.stringify(await (await fetch(`${main.url}/api/numbers`)).json()) === JSON.stringify(totals))

  // Changes made without internet
  const tray = () => { let v = []; return { get: () => v, set: x => { v = x; return true } } }
  const cut = async work => { globalThis.fetch = async () => { throw new TypeError('offline') }; try { return await work() } finally { globalThis.fetch = realFetch } }
  const trip = await createList({ title: 'ZEBRATRIP' }, { server: main.url }), tripBox = tray(), tripCopy = device(), phone = await openList(trip.info, { server: main.url, waiting: tripBox, copy: tripCopy }), laptop = await openList(trip.info, { server: main.url })
  await phone.load(); await laptop.load()
  await cut(async () => { await phone.saveItem({ id: 'hat', name: 'ZEBRAHAT', quantity: 1 }); await phone.saveItem({ id: 'hat', name: 'ZEBRAHAT2', quantity: 1 }); view = await phone.load() })
  check('a change made offline shows on this device and waits, and only its newest version', view.state === 'offline' && view.waiting === 1 && view.items[0].name === 'ZEBRAHAT2' && view.items[0].waiting && !view.onlyHere)
  check('what waits is scrambled', !JSON.stringify(tripBox.get()).includes('ZEBRA'))
  view = await phone.load()
  check('it’s sent on the next load', view.waiting === 0 && !tripBox.get().length && (await laptop.load()).items[0].name === 'ZEBRAHAT2' && tripCopy.get().length === 2)
  await cut(() => phone.saveDetails({ title: 'ZEBRAOLDER' }))
  await pause(2100); await laptop.saveDetails({ title: 'ZEBRANEWER' }); await pause(5); view = await phone.load()
  check('a newer change from another device wins, and the owner is told', view.details.title === 'ZEBRANEWER' && view.replaced === 1 && !tripBox.get().length && (await phone.load()).replaced === 0)
  const annBox = tray(), away = await friend(trip.link, { waiting: annBox, copy: device() }); await away.load()
  await cut(() => away.claim({ itemId: 'hat', name: 'cat' })); await (await friend(trip.link)).claim({ itemId: 'hat', name: 'dan' })
  view = await away.load()
  check('an offline choice counts from when it arrives, not when it was made', view.items[0].claims.map(c => c.name + c.secured).join() === 'dan1,cat0')
  const twice = annBox.get().length; await cut(() => away.withdraw('hat')); const again = annBox.get(); await away.load(); annBox.set(again); view = await away.load()
  check('sending something twice does no harm', twice === 0 && view.waiting === 0 && view.replaced === 0 && view.items[0].claims.length === 1)
  const seaBox = tray(), sea = await cut(() => createList({ title: 'ZEBRASEA' }, () => ({ server: main.url, waiting: seaBox }))), seaOwner = await openList(sea.info, { server: main.url, waiting: seaBox, copy: device() })
  await cut(async () => { await seaOwner.saveItem({ name: 'Shell', quantity: 1 }); view = await seaOwner.load() })
  check('a list can be made offline', view.onlyHere && view.waiting === 2 && view.items.length === 1 && (await (await friend(sea.link)).load()).state === 'missing')
  await seaOwner.load(); check('and arrives whole', (await (await friend(sea.link)).load()).items[0]?.name === 'Shell')
  check('without a place to wait, a change that can’t be sent is refused', await cut(() => laptop.saveDetails({ title: 'x' })).then(() => false, e => e.message === 'offline'))
  check('closing never waits', await cut(() => phone.deleteList()).then(() => false, e => e.message === 'offline') && !tripBox.get().length)
  await cut(() => away.claim({ itemId: 'hat', name: 'cat' })); await laptop.deleteList(); view = await away.load()
  check('changes waiting for a list that was closed are dropped', view.state === 'deleted' && !annBox.get().length)

  // Close
  await owner.deleteList()
  view = await ann.load()
  check('closing works, clears backups, and backups cannot bring it back', view.state === 'deleted' && annCopy.get().length === 0 && await post(current) === 410)
  await pause(1200)
  const later = visitor(); for (let i = 0; i < 4; i++) await later.pieces.visit()
  const left = (await Promise.all((await later.shelf.keys('pieces')).map(k => later.shelf.get('pieces', k)))).flatMap(p => p.entries).filter(e => listOf(e) === info.listId)
  check('a closed list’s contents are erased, and the seals still hold', left.length > 10 && left.filter(isGone).length === left.length - 1 && later.lies === 0)
  // A new host is first handed pieces with holes in them, then whole ones
  const fresh = await up(start(8917)), give = segments => fetch(`${fresh.url}/api/pieces`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ segments }) }).then(r => r.json())
  const whole = await Promise.all((await stranger2.shelf.keys('pieces')).map(k => stranger2.shelf.get('pieces', k)))
  const holed = whole.map(p => ({ ...p, entries: p.entries.map(e => (listOf(e) === party.info.listId ? { l: listOf(e), gone: leaf(e) } : e)) }))
  await give(holed); const missing = (await (await friend(party.link, { server: fresh.url })).load()).state
  const again2 = await hosting({ server: fresh.url, shelf: stranger2.shelf }).visit(), filled = await (await friend(party.link, { server: fresh.url })).load()
  check('pieces with holes don’t lock out the real ones', missing === 'missing' && filled.state === 'ok' && filled.items[0]?.name === 'ZEBRAKITE' && again2.restored === 0)
  // A list is closed, everything is lost, and the closing comes back before the gifts do
  const gone = await createList({ title: 'ZEBRAGONE' }, { server: main.url }), goneOwner = await openList(gone.info, { server: main.url })
  await goneOwner.saveItem({ name: 'Ring', quantity: 1 }); await pause(1300)
  const before = memoryShelf(); for (let i = 0; i < 6; i++) await hosting({ server: main.url, shelf: before }).visit()
  await goneOwner.deleteList(); await pause(1300)
  const after = memoryShelf(); for (let i = 0; i < 6; i++) await hosting({ server: main.url, shelf: after }).visit()
  const about = async shelf => (await Promise.all((await shelf.keys('pieces')).map(k => shelf.get('pieces', k)))).filter(p => p.entries.some(e => listOf(e) === gone.info.listId))
  const late1 = await up(start(8918)), hand = segments => fetch(`${late1.url}/api/pieces`, { method: 'PUT', body: JSON.stringify({ segments }) }), first = await about(before), closing = (await about(after)).filter(p => !first.some(f => f.seal.id === p.seal.id))
  await hand(closing); await hand(first)
  const out = memoryShelf(); await hosting({ server: late1.url, shelf: out }).visit()
  check('what comes back for a closed list is erased again', first.length > 0 && closing.length > 0 && (await about(out)).flatMap(p => p.entries).filter(e => listOf(e) === gone.info.listId && !isGone(e)).length === 1)
  check('a server cannot pretend a list was deleted', await (async () => {
    const kept = device(); kept.set(current)
    globalThis.fetch = async () => Response.json({ deleted: make(LIST, 'list', stranger, [['delete', '1']]) }, { status: 410 })
    try { const v = await (await friend(link, { copy: kept })).load(); return v.state === 'offline' && v.items.length === 1 && kept.get().length > 0 } finally { globalThis.fetch = realFetch }
  })())
  console.log(`PASS: ${done} checks`)
} catch (err) {
  console.error('FAIL', err.message, err.stack); console.error(servers.map(s => s.log().slice(-1500)).join('\n---\n')); process.exitCode = 1
} finally {
  await Promise.all(servers.map(halt))
  servers.forEach(s => rmSync(s.dir, { recursive: true, force: true }))
}
process.exit()
