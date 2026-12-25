// Settings that live in more than one file have to agree, or the site quietly stops working when it's needed most.
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, readdirSync } from 'node:fs'
import { dirname, join, normalize } from 'node:path'
import { COPY, HOME, HOST, RELAYS } from '../public/where.js'
import { hosts } from '../scripts/shops.mjs'
import { cover, coveredSize, hostCover, listCover } from '../public/cover.js'
const read = f => readFileSync(f, 'utf8'), pages = readdirSync('public').filter(f => f.endsWith('.html'))

test('every page may contact exactly the relays it’s told to use, and shops only where a list can be made', () => {
  for (const f of pages) {
    const page = read(`public/${f}`), rules = [...page.matchAll(/http-equiv="Content-Security-Policy" content="img-src ([^";]+); connect-src ([^";]+)"/g)]
    assert.equal(rules.length, 1, f)
    assert.ok(rules[0].index < page.search(/<link rel="(?!icon|apple|canonical)|<script/), `${f}: the rule only holds for what comes after it`)
    const allowed = rules[0][2].split(' '), shops = key => (page.includes('src="app.js"') ? hosts(key) : [])
    assert.deepEqual(allowed.sort(), ["'self'", ...RELAYS, ...shops('askHost')].sort(), f)
    assert.deepEqual(rules[0][1].split(' ').sort(), ["'self'", 'data:', ...shops('pictureHost')].sort(), f)
  }
})
test('no security rule is too long for Cloudflare, which would leave it out', () => { for (const line of read('public/_headers').split('\n')) assert.ok(line.length < 1900, line.slice(0, 60)) })
test('there are several relays, run by different people', () => assert.ok(new Set(RELAYS.map(r => new URL(r).hostname.split('.').slice(-2).join('.'))).size >= 5))
test('the site’s public key looks like one', () => assert.match(HOST, /^[0-9a-f]{64}$/))
test('the page lists every file it needs up front', () => {
  const need = new Set(), walk = f => { if (need.has(f)) return; need.add(f); for (const [, m] of read(`public/${f}`).matchAll(/^(?:import|export) .*?from '(\.[^']+)'/gm)) walk(normalize(join(dirname(f), m))) }
  walk('app.js'); need.delete('app.js')
  assert.deepEqual([...read('public/index.html').matchAll(/modulepreload" href="([^"]+)"/g)].map(m => m[1]).sort(), [...need].sort())
})
test('a covered entry is exactly as long as expected', () => {
  for (const n of [1, 900, 1300, 1400, 5000]) for (const letter of ['x', 'é']) {
    const e = { id: '', tags: [['d', 'x'], ['a', 'a'.repeat(32)]], content: letter.repeat(n) }
    assert.equal(coveredSize(JSON.stringify(e)), JSON.stringify(cover(e, { list: listCover('t'), host: hostCover('h') })).length)
  }
})
test('the readme and settings name the same site', () => { assert.ok(read('README.md').includes(HOME) && read('README.md').includes(COPY)) })
test('every set of checks runs both before publishing by hand and on every pull request', () => {
  const { scripts } = JSON.parse(read('package.json')), runs = s => [...new Set([...s.matchAll(/npm (?:run )?(test(?::\w+)?)/g)].map(m => m[1]))].sort()
  const every = Object.keys(scripts).filter(n => /^test(:|$)/.test(n) && n !== 'test:all').sort()
  assert.deepEqual(runs(scripts['test:all']), every)
  assert.deepEqual(runs(read('.github/workflows/check-and-publish.yml').replace(/#.*/g, '')), every)
})
test('every file the page loads is kept for when there’s no connection', () => {
  const kept = read('public/sw.js').match(/const FILES = \[([\s\S]*?)\]/)[1], files = readdirSync('public', { recursive: true }).filter(f => /\.(js|css)$/.test(f) && f !== 'sw.js' && !f.includes('test-only'))
  for (const f of files) assert.ok(kept.includes(`'/${f}'`), `${f} is missing from sw.js`)
})

test('publishing waits for approval, and only ever publishes the newest code', () => {
  const publish = read('.github/workflows/check-and-publish.yml').split(/^  publish:$/m)[1].split(/^  live-pagespeed:$/m)[0]
  assert.match(publish, /needs: check\n/)
  assert.match(publish, /environment:.*\n\s+name: live-site\n/)
  assert.ok(publish.indexOf('refs/heads/main | cut') > 0 && publish.indexOf('refs/heads/main | cut') < publish.indexOf('wrangler deploy'))
})
