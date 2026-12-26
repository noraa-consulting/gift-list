// The drawn gifts: the same for everyone, different from each other, and in the theme's own colours.
import test from 'node:test'
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { random, wrap } from '../public/wrap.js'

const { themes } = JSON.parse(readFileSync('public/themes/index.json', 'utf8')), ids = Array.from({ length: 400 }, (_, i) => `gift-${i}`)
const pictures = t => t.art.papers?.map(f => `themes/${t.id}/${f}`)
const draw = (t, id, tie) => wrap(t, id, tie, pictures(t))
const each = f => themes.forEach(t => ids.forEach(id => f(t, id)))

test('a gift always looks the same, and gifts differ', () => {
  each((t, id) => assert.equal(draw(t, id, 2), draw(t, id, 2)))
  for (const t of themes) assert.equal(new Set(ids.map(id => draw(t, id, 0))).size, ids.length, t.id)
})
// If this fails, everyone's gifts will change how they look. That's allowed, but it should be on purpose: then put the new number here.
test('gifts on lists people already have keep their drawings', () => {
  const all = createHash('sha256'); each((t, id) => all.update(draw(t, id, 2)))
  assert.equal(all.digest('hex').slice(0, 16), 'be7c6899bd0e7db3')
})
test('ribbons are the only thing that changes when a gift is picked', () => each((t, id) => {
  const [loose, band, tied] = [0, 1, 2].map(tie => draw(t, id, tie)), before = loose.slice(0, loose.lastIndexOf('</g>'))
  assert.ok(band.startsWith(before) && tied.startsWith(before), `${t.id} ${id}`)
  assert.ok(loose.length < band.length && band.length < tied.length)
}))
test('drawings are whole, small, and coloured only by the theme', () => each((t, id) => {
  const art = draw(t, id, 2)
  assert.doesNotMatch(art, /NaN|undefined|null|Infinity|style=/)
  assert.ok(art.length < 4000, `${t.id} ${id}: ${art.length}`)
  for (const [, c] of art.matchAll(/(?:fill|stroke)="([^"]+)"/g)) assert.match(c, /^(none|#000|#fff|url\(#w[a-z0-9]+\)|var\(--(p[1-6]|ribbon|ribbon-[2v]|stage|soft|accent|head-bg|head-soft|ink|alert|accent-soft)\))$/)
}))
test('nothing from a gift’s id gets into its drawing', () => {
  const art = wrap(themes[0], '"><script>alert(1)</script>', 2)
  assert.doesNotMatch(art, /script|alert/)
})
test('no two gifts share the ids inside their drawings', () => {
  const all = [...ids.map(id => wrap(themes[0], id, 2)).join('').matchAll(/ id="([^"]+)"/g)].map(m => m[1])
  assert.equal(new Set(all).size, all.length)
})
test('a theme needs no colours for its papers, and none at all is fine too', () => {
  const { p1, p2, p3, p4, p5, p6, ...style } = themes[0].style
  for (const t of [{ ...themes[0], style }, { id: 'general', occasion: 'general', art: 'general', style: {} }]) for (const id of ids) assert.doesNotMatch(draw(t, id, 2), /NaN|undefined/)
})
test('chance is fair', () => {
  const seen = Array(7).fill(0)
  for (let i = 0; i < 14000; i++) seen[random(`id-${i}`, 'shape')(0, 6)]++
  assert.ok(seen.every(n => n > 1800 && n < 2200), seen.join(' '))
})
