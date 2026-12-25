import test from 'node:test'
import assert from 'node:assert/strict'
import { RECEIPT, agreedTime, inOrder } from './witness.js'
import { finalizeEvent, generateSecretKey, getPublicKey } from '../../public/vendor/sign.js'

const T = 1_798_000_000_000, keys = Array.from({ length: 3 }, generateSecretKey), W = keys.map(k => getPublicKey(k)), [ann, ben] = ['aa', 'bb'].map(x => x.repeat(32))
const saw = (who, id, ms) => finalizeEvent({ kind: RECEIPT, created_at: 1, tags: [['e', id]], content: String(T + ms) }, who)
const all = (id, ...times) => times.flatMap((t, i) => (t === null ? [] : [saw(keys[i], id, t)]))
const winner = (a, b) => inOrder([{ id: ann, receipts: a }, { id: ben, receipts: b }], W)[0].id

test('the choice most relays saw first wins, in whatever order you hear about them', () => {
  const a = all(ann, 100, 120, 90), b = all(ben, 200, 210, 190)
  assert.equal(winner(a, b), ann)
  assert.equal(inOrder([{ id: ben, receipts: b.toReversed() }, { id: ann, receipts: a.toReversed() }], W)[0].id, ann)
})
test('one relay that lies or is down can’t change the result', () => {
  assert.equal(winner(all(ann, 100, 120, 90), all(ben, -99999, 210, 190)), ann)
  assert.equal(winner(all(ann, null, 120, 90), all(ben, 200, 210, 190)), ann)
  assert.equal(winner(all(ann, 99999, 120, 90), all(ben, 200, 210, 190)), ann)
})
test('two of three lying does change it: that’s the limit', () => assert.equal(winner(all(ann, 100, 120, 90), all(ben, -500, -500, 190)), ben))
test('receipts from strangers, forgeries and other choices don’t count', () => {
  const outsider = generateSecretKey(), forged = { ...saw(keys[0], ann, 5), content: String(T) }
  assert.equal(agreedTime(ann, [saw(outsider, ann, 1), saw(outsider, ann, 1), saw(keys[1], ann, 7)], W), null)
  assert.equal(agreedTime(ann, [forged, saw(keys[1], ann, 7)], W), null)
  assert.equal(agreedTime(ann, [saw(keys[0], ben, 5), saw(keys[1], ann, 7)], W), null)
  assert.equal(agreedTime(ann, [saw(keys[0], ann, 5), saw(keys[0], ann, 6)], W), null)
})
test('a dead heat still has one winner, and everyone picks the same one', () => {
  const x = all(ann, 100, 100, 100), y = all(ben, 100, 100, 100)
  assert.equal(winner(x, y), ann); assert.equal(inOrder([{ id: ben, receipts: y }, { id: ann, receipts: x }], W)[0].id, ann)
})
