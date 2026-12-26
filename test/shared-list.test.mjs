// The promise behind every list: what's already in the shared record keeps opening, everywhere. People's devices hold it, so it can't be converted later.
// Each folder in test/shared-list is a published version, frozen: its code, and a list it saved. Never change one to make a test pass.
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, readdirSync } from 'node:fs'
const STOP = 'THIS BREAKS THE SHARED LIST FORMAT. Stop: it needs its own approval before it is made, and another before it is published. See “The shared list format” in CLAUDE.md.'
const parts = async at => Object.fromEntries(await Promise.all(['store', 'secret', 'cover', 'record', 'rules', 'vendor/sign'].map(async f => [f, await import(`${at}/${f}.js`)])))
const now = await parts('../public'), dir = 'test/shared-list'
// A stand-in for the host: keeps the newest of each entry, in order.
async function hosting(rules, events, work) {
  const real = globalThis.fetch
  globalThis.fetch = async (_, { method, body }) => {
    if (method === 'POST') { const sent = JSON.parse(body).events; events = rules.newestOf([...events, ...sent]); return Response.json({ saved: sent.length }) }
    return Response.json({ events })
  }
  try { return await work(() => events) } finally { globalThis.fetch = real }
}
const open = async (v, link, guestKey) => v.store.openList(await v.secret.readLink(link), guestKey && { guestKey })
const within = (whole, part) => { for (const [k, v] of Object.entries(part)) if (v && typeof v === 'object') within(whole[k], v); else assert.equal(whole[k], v, `${STOP} (${k})`) }

for (const name of readdirSync(dir)) {
  const old = await parts(`./shared-list/${name}`), f = JSON.parse(readFileSync(`${dir}/${name}/list.json`, 'utf8'))
  test(`a list saved by the version of ${name} opens, with the same gifts, picks and order`, () => hosting(now.rules, f.events, async () => {
    const view = await (await open(now, f.link, now.secret.toBytes(f.guestKey))).load()
    assert.equal(view.state, 'ok', STOP); assert.equal(view.items.length, f.view.items.length, STOP); within(view, f.view)
    assert.equal(now.secret.listLink(await now.secret.readLink(f.edit)), f.link, STOP)
  }))
  test(`what visitors hold from ${name} still proves itself, and still opens`, async () => {
    const { segment, host, hostSecret } = f, box = await now.secret.openBox(await now.secret.readLink(f.link))
    assert.ok(now.record.readSegment(segment, host), STOP); assert.ok(now.record.readReceipt(f.receipt, host), STOP)
    assert.deepEqual(segment.entries.map(box.uncover), f.events, STOP)
    assert.deepEqual(segment.entries.map(e => now.cover.uncover(e, { host: now.cover.hostCover(hostSecret) })), f.events, STOP)
    const path = now.record.proofs(segment.entries)[1]
    assert.ok(old.record.provenIn(old.record.readSeal(segment.seal, host), segment.entries[1], 1, path), STOP)
  })
  // Someone can have an older page open, or a copy kept for when there's no internet.
  test(`a page from ${name} can read and add to a list made today`, () => hosting(now.rules, [], async events => {
    const { sealUp, readSeal } = now.record, key = now['vendor/sign'].generateSecretKey(), info = await now.secret.readLink(now.secret.editLink(key)), link = now.secret.listLink(info), mine = await now.store.openList(info), guest = now['vendor/sign'].generateSecretKey(), other = now['vendor/sign'].generateSecretKey()
    await mine.saveDetails({ title: 'Today', look: 'christmas', theme: 'christmas-snow' })
    await mine.saveItem({ id: 'gpu', name: 'This one', quantity: 1, exact: true, want: 1, added: 1, others: [{ id: 'b', name: 'Or this one', price: '$9' }] })
    await mine.saveItem({ id: 'socks', name: 'Socks', quantity: 3, want: -1, added: 2 })
    await (await open(now, link, guest)).claim({ itemId: 'gpu', name: 'Ann', choice: 'b' })
    await (await open(old, link, other)).claim({ itemId: 'gpu', name: 'Ben' }); await (await open(old, link, other)).claim({ itemId: 'socks', quantity: 2, name: 'Ben' })
    const said = view => view.items.map(i => [i.id, i.name, i.quantity, i.remaining, i.claims.map(c => [c.name, c.secured])]).sort()
    const before = await (await open(old, link, other)).load(), today = await (await open(now, link, other)).load()
    assert.equal(before.state, 'ok', STOP); assert.equal(before.details.title, 'Today', STOP); assert.deepEqual(said(before), said(today), STOP)
    assert.deepEqual(said(today), [['gpu', 'This one', 1, 0, [['Ann', 1], ['Ben', 0]]], ['socks', 'Socks', 3, 1, [['Ben', 2]]]])
    const box = await now.secret.openBox(info), covered = events().map(e => now.cover.cover(e, { list: now.cover.listCover(box.token), host: now.cover.hostCover('b'.repeat(64)) })), seal = sealUp(covered, { epoch: now.record.newEpoch(), number: 0, before: '', start: 0 }, key)
    assert.ok(readSeal(seal, seal.pubkey)); assert.ok(old.record.readSegment({ seal, entries: covered }, seal.pubkey), STOP)
    assert.deepEqual(covered.map((await old.secret.openBox(await old.secret.readLink(link))).uncover), events(), STOP)
  }))
  // A hold is new since then. An older page has to show something true, and must never show the gift as taken once the hold has ended.
  test(`a page from ${name} shows a gift on hold as still available, and a pick made there counts`, () => hosting(now.rules, [], async () => {
    const newKey = now['vendor/sign'].generateSecretKey, info = await now.secret.readLink(now.secret.editLink(newKey())), link = now.secret.listLink(info), mine = await now.store.openList(info), ann = newKey(), ben = newKey()
    await mine.saveDetails({ title: 'Today' }); await mine.saveItem({ id: 'kite', name: 'Kite', quantity: 1 })
    await (await open(now, link, ann)).hold({ itemId: 'kite', name: 'Ann' })
    const there = await (await open(old, link, ben)).load(), here = await (await open(now, link, ben)).load()
    assert.deepEqual([there.items[0].remaining, there.items[0].claims], [1, []], STOP); assert.deepEqual([here.items[0].remaining, here.items[0].free, here.items[0].holds[0].name], [1, 0, 'Ann'])
    await (await open(old, link, ben)).claim({ itemId: 'kite', name: 'Ben' })
    const [kite] = (await (await open(now, link, ann)).load()).items
    assert.deepEqual([kite.claims[0].name, kite.claims[0].secured, kite.holds[0].mine, kite.holds[0].secured], ['Ben', 1, true, 0])
  }))
}
