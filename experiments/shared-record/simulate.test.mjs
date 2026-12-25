import test from 'node:test'
import assert from 'node:assert/strict'
import { run } from './simulate.mjs'
test('no room to hold anything brings nothing back', () => assert.equal(run({ perDay: 20, mb: 0, keep: true })[30], 0))
test('if everyone holds everything and keeps it, everything comes back', () => { const r = run({ perDay: 20, mb: 1e4, keep: true }); assert.equal(r[30], 1); assert.equal(r.whole30, 1) })
test('pieces held only while the page is open can’t come back later', () => { const r = run({ perDay: 100, mb: 5, keep: false }); assert.equal(r.now, r[30]) })
test('whole lists never come back faster than the pieces they are made of', () => { const r = run({ perDay: 100, mb: 2, keep: true }); assert.ok(r.whole1 <= r[1] && r.whole7 <= r[7] + .01) })
