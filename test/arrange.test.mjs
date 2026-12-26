import assert from 'node:assert/strict'
import { test } from 'node:test'
import { SORTS, amountOf, arrange, pickOne } from '../public/arrange.js'

const gift = (title, price, more = {}) => ({ id: title, title, price, quantity: 1, added: 0, choices: [], remaining: 1, removed: false, claims: [], holds: [], free: more.remaining ?? 1, ...more })
const names = list => list.map(i => i.title)

test('reads the number in a price, however it is written', () => {
  for (const [text, want] of [['$45', 45], ['£7.95', 7.95], ['45,99 €', 45.99], ['$1,299.50', 1299.5], ['1.299,00 €', 1299], ['MX$1,345', 1345], ['1 299 kr', 1299], ["CHF 1'250.-", 1250], ['about $5', 5], ['$45 2 pack', 45], ['2 for $10', 10], ['Pack of 3, $20', 20], ['$.99', 0.99], ['Rs.50', 50], ['$45 200 count', 45], ['3 x 5 €', 5], ['1,00,000', 100000], ['', null], ['free', null]]) assert.equal(amountOf(text), want, text)
})
test('sorts by price, by the price for all wanted, by date and by name', () => {
  const list = [gift('b', '$10', { quantity: 5, added: 2 }), gift('A', '$30', { added: 3 }), gift('c', '', { added: 1 })]
  const by = sort => names(arrange(list, { sort }))
  assert.deepEqual(by('wanted'), ['b', 'A', 'c'])
  assert.deepEqual(by('cheap'), ['b', 'A', 'c']); assert.deepEqual(by('dear'), ['A', 'b', 'c'], 'no price stays last')
  assert.deepEqual(by('total-low'), ['A', 'b', 'c']); assert.deepEqual(by('total-high'), ['b', 'A', 'c'])
  assert.deepEqual(by('new'), ['A', 'b', 'c']); assert.deepEqual(by('old'), ['c', 'b', 'A'])
  assert.deepEqual(by('az'), ['A', 'b', 'c']); assert.deepEqual(by('za'), ['c', 'b', 'A'])
  assert.equal(new Set(SORTS.map(s => s[0])).size, SORTS.length)
})
test('a price range keeps a gift if any of its choices is inside it', () => {
  const list = [gift('cheap', '$5'), gift('dear', '$80'), gift('either', '$80', { choices: [{ price: '$80' }, { price: '$15' }] }), gift('none', '')]
  assert.deepEqual(names(arrange(list, { from: 10, to: 20 })), ['either'])
  assert.deepEqual(names(arrange(list, { from: 50 })), ['dear', 'either'])
  assert.deepEqual(names(arrange(list, {})), ['cheap', 'dear', 'either', 'none'])
})
test('a gift this person picked stays, whatever the range', () => assert.deepEqual(names(arrange([gift('mine', '$80', { claims: [{ mine: true }] }), gift('other', '$80')], { to: 10 })), ['mine']))
test('picks only what could still be got, and something new each time', () => {
  const list = [gift('taken', '', { remaining: 0 }), gift('mine', '', { claims: [{ mine: true }] }), gift('gone', '', { removed: true }), gift('a', ''), gift('b', '')]
  assert.equal(pickOne(list, null, () => 0).title, 'a'); assert.equal(pickOne(list, 'a', () => 0).title, 'b'); assert.equal(pickOne([list[3]], 'a', () => 0).title, 'a')
  assert.equal(pickOne(list.slice(0, 3)), null)
})
