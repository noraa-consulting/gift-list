import { made as previews } from '../scripts/previews.mjs'
import test from 'node:test'
import assert from 'node:assert/strict'
import { CLAIM, ITEM, LIST } from '../public/rules.js'
import { readFileSync, readdirSync } from 'node:fs'
import { HOLD, replay } from '../public/store.js'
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
  const files = readdirSync('public', { recursive: true, withFileTypes: true }).filter(f => f.isFile() && !['_headers', 'sw.js'].includes(f.name) && !/themes\/[^/]+$/.test(f.parentPath) && f.name !== 'occasions.json' && !/\.well-known/.test(f.parentPath) && !/^(robots|llms|[0-9a-f]{32})\.txt$|^sitemap\.xml$/.test(f.name) && !/previews$/.test(f.parentPath) && !Object.keys(previews()).includes(`${f.parentPath}/${f.name}`) && !f.name.endsWith('-test-only.js')).map(f => `${f.parentPath}/${f.name}`.replace('public', '').replace('/index.html', '/').replace(/\.html$/, '')).sort()
  const listed = [...readFileSync('public/sw.js', 'utf8').match(/const FILES = \[([\s\S]*?)\]/)[1].matchAll(/'([^']+)'/g)].map(m => m[1]).sort()
  assert.deepEqual(listed, files)
})
test('several of one gift are shared out in order', () => {
  const entries = [item({ quantity: 3 }), claim('ann', 2), claim('ben', 2)]
  assert.deepEqual(secured(entries).map(c => c[1]), [2, 1])
  assert.equal(replay(entries).items[0].remaining, 0)
})
test('one of several: whichever is picked, the whole gift is taken', () => {
  const others = [{ id: 'b', name: 'Red mug', price: '$9' }, { id: 'b', name: 'Twice' }, { id: 'c', name: '' }, { id: 'no spaces', name: 'x' }, null, { id: 'first', name: 'Pretender' }], pick = (who, choice) => entry(CLAIM, who, 'hidden', { itemId: 'mug', quantity: 1, name: who, ...(choice && { choice }) })
  const [mug] = replay([item({ quantity: 5, others }), pick('ann', 'b'), pick('ben', 'first')], 'ann').items
  assert.deepEqual([mug.title, mug.quantity, mug.remaining, mug.choices.map(c => c.id)], ['Mug or Red mug', 1, 0, ['first', 'b']])
  assert.deepEqual(mug.claims.map(c => [c.name, c.secured, c.choice.name]), [['ann', 1, 'Red mug'], ['ben', 0, 'Mug']])
  // Taking the first one out moves the next one up, and a claim still knows which it was for.
  const [after] = replay([item({ name: 'Red mug', first: 'b' }), pick('ann', 'b'), pick('ben')]).items
  assert.deepEqual([after.choices, after.title, after.claims.map(c => c.choice?.name)], [[], 'Red mug', ['Red mug', undefined]])
  assert.equal(replay([item({ others: 'nonsense', quantity: 2 })]).items[0].quantity, 2)
  assert.equal(replay([item({ others: Array.from({ length: 50 }, (_, n) => ({ id: `n${n}`, name: 'x' })) })]).items[0].choices.length, 6)
})
test('what they want most comes first, then the newest', () => {
  const gift = (d, want) => entry(ITEM, 'owner', d, { name: d, ...(want !== undefined && { want }) })
  assert.deepEqual(replay([gift('nice', -1), gift('love', 1), gift('old'), gift('new', 0), gift('odd', 99), gift('love2', 1)]).items.map(i => i.id), ['love2', 'love', 'odd', 'new', 'old', 'nice'])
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
  assert.deepEqual(replay([entry(LIST, 'owner', 'list', { title: 5, years: 'x' })]).details, { title: '', when: '', note: '', look: '', theme: '', years: null, day: '', show: false })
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

const hold = (who, quantity = 1, until = n + 100) => entry(CLAIM, who, 'hidden', { itemId: 'mug', quantity: 0, name: who, hold: quantity, until })
const holds = (entries, me, now = n) => { const [i] = replay(entries, me, new Set(), now).items; return { remaining: i.remaining, free: i.free, ended: !!i.ended, holds: i.holds.map(h => [h.name, h.secured]) } }

test('a hold keeps a gift for someone, but it still counts as needed, and it ends by itself', () => {
  const entries = [item({ quantity: 3 }), hold('ann', 2)], after = n + 200
  assert.deepEqual(holds(entries, 'ben'), { remaining: 3, free: 1, ended: false, holds: [['ann', 2]] })
  assert.deepEqual(holds(entries, 'ann'), { remaining: 3, free: 3, ended: false, holds: [['ann', 2]] })
  assert.deepEqual(holds(entries, 'ben', after), { remaining: 3, free: 3, ended: false, holds: [] })
  assert.deepEqual(holds(entries, 'ann', after), { remaining: 3, free: 3, ended: true, holds: [] })
})
test('the first hold wins, and whoever is getting it comes before both', () => {
  const entries = [item(), hold('ann'), hold('ben')]
  assert.deepEqual(holds(entries, 'ben').holds, [['ann', 1], ['ben', 0]]); assert.deepEqual(holds(entries, 'cat').holds, [['ann', 1]])
  assert.deepEqual(holds([...entries, claim('cat')], 'ann'), { remaining: 0, free: 0, ended: false, holds: [['ann', 0]] })
})
test('a hold becomes a pick, or goes, and can’t be made to last longer or hold nonsense', () => {
  const kite = item()
  assert.deepEqual(holds([kite, claim('ann')]).holds, []); assert.deepEqual(holds([kite, claim('ann', 0)]).holds, [])
  const long = hold('ann', 1, 1e12); assert.equal(replay([kite, long], null, new Set(), n).items[0].holds[0].until, long.e.created_at + HOLD)
  for (const bad of [hold('a', -1), hold('b', 1.5), hold('c', 1e9), hold('d', 1, 'soon'), hold('e', 1, null)]) assert.deepEqual(holds([kite, bad]).holds, [])
})
