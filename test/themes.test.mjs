// Themes are data, and anyone may add one. These check that the checker catches what would make a list hard to read or unsafe to open.
import test from 'node:test'
import assert from 'node:assert/strict'
import { cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { build } from '../scripts/themes.mjs'

const real = build(), list = JSON.parse(real.index)
const shelf = { ok: true, json: async () => list }, was = globalThis.fetch
globalThis.fetch = async () => shelf
const { choices, occasionOf, themeOf } = await import('../public/themes.js')
globalThis.fetch = was
const broken = change => {
  const dir = mkdtempSync(join(tmpdir(), 'gift-list-themes-'))
  try { cpSync('public/themes', dir, { recursive: true }); change(dir); return build(dir).problems.join('\n') } finally { rmSync(dir, { recursive: true, force: true }) }
}
const edit = (dir, id, f) => { const at = join(dir, id, 'theme.json'), t = JSON.parse(readFileSync(at, 'utf8')); f(t); writeFileSync(at, JSON.stringify(t)) }

test('every theme is ready to use', () => assert.deepEqual(real.problems, []))
test('the list of themes the page reads is up to date', () => assert.equal(readFileSync('public/themes/index.json', 'utf8'), real.index))
test('lists made before themes had names keep their look', () => {
  for (const [look, id] of [['birthday', 'birthday-candles'], ['christmas', 'christmas-oranges'], ['wedding', 'wedding-knot'], ['anniversary', 'anniversary-rings'], ['general', 'general'], ['', 'general']]) assert.equal(themeOf({ look }).id, id)
})
test('a theme this device doesn’t know becomes the occasion’s standard one', () => {
  assert.equal(themeOf({ look: 'christmas', theme: 'christmas-2031' }).id, 'christmas-oranges')
  assert.equal(themeOf({ look: 'halloween', theme: 'halloween-bats' }).id, 'general')
  assert.equal(themeOf({ look: 'christmas', theme: 'birthday-balloons' }).id, 'christmas-oranges')
  assert.equal(occasionOf({ look: '__proto__' }).id, 'general')
})
test('an occasion can have several themes', () => assert.ok(choices('christmas').length >= 2 && choices('birthday').length >= 2))
test('seasonal and retired themes leave the picker, but lists that have one keep it', () => {
  const t = list.themes.find(t => t.id === 'christmas-snow'), offered = (day, now) => choices('christmas', now, new Date(`2027-${day}T12:00`)).some(x => x.id === t.id)
  Object.assign(t, { from: '11-01', until: '01-06' })
  assert.deepEqual([offered('12-24'), offered('01-03'), offered('07-01'), offered('07-01', t.id)], [true, true, false, true])
  delete t.from; delete t.until; t.retired = true
  assert.deepEqual([offered('12-24'), offered('12-24', t.id), themeOf({ look: 'christmas', theme: t.id }).id], [false, true, t.id])
  delete t.retired
})
test('mistakes in a theme are explained', () => {
  assert.match(broken(d => edit(d, 'christmas-snow', t => { t.style.soft = '#c8d0e0' })), /christmas-snow: "soft" .* too hard to see on "bg"/)
  assert.match(broken(d => edit(d, 'christmas-snow', t => { t.occasion = 'xmas' })), /"occasion" has to be one of/)
  assert.match(broken(d => edit(d, 'christmas-snow', t => { t.art.papers.push('paper-9.svg') })), /paper-9\.svg isn't in the folder/)
  assert.match(broken(d => edit(d, 'christmas-snow', t => { t.style.stage = 'url(https://x.example)' })), /can't be/)
  assert.match(broken(d => writeFileSync(join(d, 'christmas-snow', 'theme.json'), '{')), /can't be read/)
  assert.match(broken(d => rmSync(join(d, 'christmas-oranges'), { recursive: true })), /standard theme for christmas/)
})
test('a picture can’t bring anything but drawing', () => {
  for (const bad of ['<script>1</script>', '<image href="https://x.example/a.png"/>', '<g onload="x()"/>']) assert.match(broken(d => writeFileSync(join(d, 'christmas-snow', 'bow.svg'), `<svg xmlns="http://www.w3.org/2000/svg">${bad}</svg>`)), /isn't drawing/)
})
