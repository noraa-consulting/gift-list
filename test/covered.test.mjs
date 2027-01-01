import test from 'node:test'
import assert from 'node:assert/strict'
import { dayAfter, noteOf, noteTime, realDay, sees } from '../public/covered.js'
import { openList, replay } from '../public/store.js'
import { LIST, newestOf } from '../public/rules.js'
import * as secret from '../public/secret.js'
import { generateSecretKey } from '../public/vendor/sign.js'
import * as older from './shared-list/2026-12-25/store.js' // a frozen earlier page. Only read, never changed

const at = (...d) => new Date(...d), said = d => new Date(noteTime(...d) * 1000)
const gift = (claims = [], more = {}) => ({ quantity: 1, removed: false, claims: claims.map(([at, quantity = 1]) => ({ at, quantity })), ...more })

test('purchases show when asked for, or from the day after the event', () => {
  assert.equal(sees({ show: false, day: '' }), false); assert.equal(sees({ show: true, day: '' }), true)
  const day = { show: false, day: '2027-03-13' }
  assert.deepEqual([at(2027, 2, 12), at(2027, 2, 13, 23, 59), at(2027, 2, 14)].map(now => sees(day, now)), [false, false, true])
  assert.equal(dayAfter('2027-12-31').getTime(), at(2028, 0, 1).getTime())
  assert.deepEqual(['2027-02-29', '2028-02-29', '13 March', '', null, 20270313].map(realDay), ['', '2028-02-29', '', '', '', ''])
})
test('a note comes at 9, at least 9 hours after the last pick it counts', () => {
  assert.deepEqual(said(['day', at(2027, 2, 10, 8, 59)]), at(2027, 2, 9)); assert.deepEqual(said(['day', at(2027, 2, 10, 9)]), at(2027, 2, 10))
  // 8 March 2027 is a Monday
  assert.deepEqual([at(2027, 2, 8, 8), at(2027, 2, 8, 9), at(2027, 2, 14, 23)].map(now => said(['week', now])), [at(2027, 2, 1), at(2027, 2, 8), at(2027, 2, 8)])
  for (let h = 0; h < 24 * 400; h++) for (const often of ['day', 'week']) { const now = at(2027, 0, 1, h); assert.ok(now / 1000 - noteTime(often, now) >= 8 * 3600, `${now}`) } // 8 where the clocks go forward that night
})
test('a note says how many are covered, never which, and stays vague when a number would give it away', () => {
  const say = (covered, all) => noteOf(Array.from({ length: all }, (_, n) => gift(n < covered ? [[5]] : [])), 10)
  assert.deepEqual([0, 1, 2, 3, 4, 8, 9].map(n => say(n, 9)), ['', 'Some of your list is covered.', 'Some of your list is covered.', '3 gifts on your list are covered.', '4 gifts on your list are covered.', '8 gifts on your list are covered.', '8 gifts on your list are covered.'])
  assert.equal(say(3, 3), 'Some of your list is covered.')
  const rest = [gift(), gift()]
  assert.equal(noteOf([gift([[10]]), ...rest], 10), '', 'too new to count')
  assert.equal(noteOf([gift([[5, 1]], { quantity: 2 }), ...rest], 10), '', 'only part of it is covered')
  assert.equal(noteOf([gift([[5], [6]], { quantity: 2 }), ...rest], 10), 'Some of your list is covered.')
  assert.equal(noteOf([gift([], { holds: [{ secured: 1 }] }), ...rest], 10), '', 'a hold isn’t a purchase')
})
test('lists from before this stay a surprise, and nonsense is ignored', () => {
  const details = d => { const { show, day } = replay([{ e: { id: 'a', kind: LIST, pubkey: 'o', created_at: 1, tags: [['d', 'list'], ['a', 'x']] }, content: { title: 'x', ...d } }]).details; return [show, day] }
  assert.deepEqual([{}, { show: 'yes', day: 'soon' }, { show: true, day: '2027-03-13' }].map(details), [[false, ''], [false, ''], [true, '2027-03-13']])
})
test('an earlier page opens a list with these settings, and if it saves over them, it’s a surprise again', async () => {
  const real = globalThis.fetch; let events = []
  globalThis.fetch = async (_, { method, body }) => { if (method !== 'POST') return Response.json({ events }); const sent = JSON.parse(body).events; events = newestOf([...events, ...sent]); return Response.json({ saved: sent.length }) }
  try {
    const info = await secret.readLink(secret.editLink(generateSecretKey())), now = await openList(info), then = await older.openList(info)
    await now.saveDetails({ title: 'Party', when: 'Saturday', show: true, day: '2027-03-13' }); await now.saveItem({ id: 'kite', name: 'Kite', quantity: 1 })
    const view = await then.load(); assert.deepEqual([view.state, view.details.title, view.details.when, view.items[0].name], ['ok', 'Party', 'Saturday', 'Kite'])
    await then.saveDetails({ ...view.details, title: 'Big party' })
    const { title, show, day } = (await now.load()).details; assert.deepEqual([title, show, day], ['Big party', false, ''])
  } finally { globalThis.fetch = real }
})
