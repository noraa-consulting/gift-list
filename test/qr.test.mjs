// The codes are compared with another program's (qrencode 4), which drew the same text at the same level.
// It may choose another of the eight masks, which is as good, so its mask is given here. Kept as fingerprints, to stay small.
import test from 'node:test'
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { codeColour, qr, qrDrawing } from '../public/qr.js'

const letters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_'
const link = n => ('https://gift-list.example/christmas-snow#list-' + letters.repeat(12)).slice(0, n)
const print = rows => createHash('sha256').update(rows.map(r => r.map(Number).join('')).join('\n')).digest('hex').slice(0, 16)

test('codes are the same as another program draws, from the smallest to the largest', () => {
  for (const [text, mask, want] of [['hello', 7, '683921f56b2988dd'], [link(30), 3, 'fa36b2e14f397e6f'], [link(130), 4, '3e73591346d58a52'], [link(250), 2, '62f6c6d05d0f8030'], [link(660), 1, '678c7889e1582697']]) assert.equal(print(qr(text, mask)), want, `${text.length} letters`)
})
test('the mask it picks itself is one of the eight', () => { const text = link(130), own = print(qr(text)); assert.ok(Array.from({ length: 8 }, (_, m) => print(qr(text, m))).includes(own)) })
test('something too long is refused, rather than drawn wrong', () => assert.throws(() => qr('x'.repeat(700)), /too long/))
test('the drawing has the empty border scanners need, and nothing of the link in its code', () => {
  const svg = qrDrawing(link(130)), size = qr(link(130)).length + 8
  assert.match(svg, new RegExp(`viewBox="0 0 ${size} ${size}"`)); assert.match(svg, /d="M4 4h7v1/); assert.doesNotMatch(svg, /gift-list/)
})
test('in every theme, the code is dark enough to scan', () => {
  const { themes } = JSON.parse(readFileSync('public/themes/index.json', 'utf8'))
  for (const t of themes) assert.notEqual(codeColour(t.style), '#000000', `${t.id} has no colour dark enough, so its codes would be black`)
  assert.equal(codeColour({ accent: '#ffb052' }), '#000000'); assert.equal(codeColour({}), '#000000')
})
