import test from 'node:test'
import assert from 'node:assert/strict'
import { CLAIM, ITEM, LIST } from '../public/rules.js'
import { readFileSync, readdirSync } from 'node:fs'
import { replay } from '../public/store.js'
import { editLink, listLink, openBox, readLink } from '../public/secret.js'
import { generateSecretKey } from '../public/vendor/sign.js'

let n = 0
const entry = (kind, pubkey, d, content) => ({ e: { id: `e${n++}`, kind, pubkey, created_at: n, tags: [['d', d], ['a', 'x']] }, content })
const item = extra => entry(ITEM, 'owner', 'mug', { name: 'Mug', ...extra })
const claim = (who, quantity = 1) => entry(CLAIM, who, 'hidden', { itemId: 'mug', quantity, name: who })
const secured = (entries, me) => replay(entries, me).items[0].claims.map(c => [c.name, c.secured, c.mine])

test('first saved claim wins the last one, and the later one is flagged', () => {
  assert.deepEqual(secured([item(), claim('ann'), claim('ben')], 'ben'), [['ann', 1, false], ['ben', 0, true]])
})
test('changing your mind frees the gift', () => {
  assert.deepEqual(secured([item(), claim('ben'), claim('ann', 0)]), [['ben', 1, false]])
})
test('changes that are not sent yet are marked, and nothing else is', () => {
  const mug = item(), lamp = entry(ITEM, 'owner', 'lamp', { name: 'Lamp' }), mine = claim('ben'), waiting = ids => replay([mug, lamp, mine], 'ben', new Set(ids)).items.filter(i => i.waiting).map(i => i.id)
  assert.deepEqual(waiting([]), [])
  assert.deepEqual(waiting([mine.e.id]), ['mug'])
  assert.deepEqual(waiting([lamp.e.id]), ['lamp'])
})
test('every file of the site is kept for opening without internet', () => {
  const files = readdirSync('public', { recursive: true, withFileTypes: true }).filter(f => f.isFile() && !['_headers', 'sw.js'].includes(f.name) && !/themes\/[^/]+$/.test(f.parentPath) && f.name !== 'occasions.json' && !/\.well-known/.test(f.parentPath) && !/^(robots|llms|[0-9a-f]{32})\.txt$|^sitemap\.xml$|^preview\.png$/.test(f.name) && !f.name.endsWith('-test-only.js')).map(f => `${f.parentPath}/${f.name}`.replace('public', '').replace('/index.html', '/').replace(/\.html$/, '')).sort()
  const listed = [...readFileSync('public/sw.js', 'utf8').match(/const FILES = \[([\s\S]*?)\]/)[1].matchAll(/'([^']+)'/g)].map(m => m[1]).sort()
  assert.deepEqual(listed, files)
})
test('several of one gift are shared out in order', () => {
  const entries = [item({ quantity: 3 }), claim('ann', 2), claim('ben', 2)]
  assert.deepEqual(secured(entries).map(c => c[1]), [2, 1])
  assert.equal(replay(entries).items[0].remaining, 0)
})
test('nonsense quantities are ignored', () => {
  assert.equal(replay([item({ quantity: 2 }), claim('a', -5), claim('b', 1.5), claim('c', 1e9)]).items[0].remaining, 2)
})
test('a removed gift is shown only to people who were getting it', () => {
  const entries = [item({ removed: true }), claim('ann')]
  assert.equal(replay(entries, 'ann').items.length, 1)
  assert.equal(replay(entries, 'ben').items.length, 0)
  assert.equal(replay(entries).items.length, 0)
})
test('odd or missing details do not break the page', () => {
  assert.deepEqual(replay([entry(LIST, 'owner', 'list', { title: 5, years: 'x' })]).details, { title: '', when: '', note: '', look: '', theme: '', years: null })
})

test('both links open the same list, and the friends link has no editing key', async () => {
  const own = await readLink(editLink(generateSecretKey()))
  const friends = await readLink(listLink(own))
  assert.equal(friends.listId, own.listId)
  assert.deepEqual(friends.reading, own.reading)
  assert.equal(friends.ownerKey, null)
  assert.equal((await openBox(friends)).token, (await openBox(own)).token)
})
test('cut-off or made-up links are refused', async () => {
  const link = editLink(generateSecretKey())
  for (const bad of ['', '#', '#edit-', link.slice(0, -4), '#list-' + link.slice(6), '#edit-!!!']) await assert.rejects(readLink(bad))
})
test('content only opens with the right link and in its own place, and hides its length', async () => {
  const a = await openBox(await readLink(editLink(generateSecretKey()))), b = await openBox(await readLink(editLink(generateSecretKey())))
  const place = { kind: ITEM, pubkey: 'p', d: 'one' }
  const locked = await a.lock({ name: 'Mug' }, place)
  assert.deepEqual(await a.unlock(locked, place), { name: 'Mug' })
  await assert.rejects(b.unlock(locked, place))
  await assert.rejects(a.unlock(locked, { ...place, d: 'two' }))
  assert.equal(locked.length, (await a.lock({ name: 'A much longer gift name than that' }, place)).length)
})
