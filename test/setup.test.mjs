// Settings that live in more than one file have to agree, or the site quietly stops working when it's needed most.
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, readdirSync } from 'node:fs'
import { COPY, HOME, RELAYS } from '../public/where.js'
const read = f => readFileSync(f, 'utf8'), connect = read('public/_headers').match(/connect-src ([^;]+)/)[1].split(' ')

test('the page may contact exactly the relays it’s told to use', () => assert.deepEqual(connect.filter(x => x.startsWith('wss:')).sort(), [...RELAYS].sort()))
test('there are several relays, run by different people', () => assert.ok(new Set(RELAYS.map(r => new URL(r).hostname.split('.').slice(-2).join('.'))).size >= 5))
test('our server lets in the second address, and nothing else', () => assert.equal(read('src/worker.js').match(/const COPY = '(.+)'/)[1], new URL(COPY).origin))
test('the readme and settings name the same site', () => { assert.ok(read('README.md').includes(HOME) && read('README.md').includes(COPY)) })
test('every file the page loads is kept for when there’s no connection', () => {
  const kept = read('public/sw.js').match(/const FILES = \[([\s\S]*?)\]/)[1], files = readdirSync('public', { recursive: true }).filter(f => /\.(js|css)$/.test(f) && f !== 'sw.js' && !f.includes('test-only'))
  for (const f of files) assert.ok(kept.includes(`'/${f}'`), `${f} is missing from sw.js`)
})
