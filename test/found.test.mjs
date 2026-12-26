// What search engines and AI assistants are told about this site. None of it may ever come from someone's list.
import test from 'node:test'
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { existsSync, mkdtempSync, readFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { made, pictures } from '../scripts/previews.mjs'
import { listings } from '../scripts/listings.mjs'
import { key, message, pages } from '../scripts/search-engines.mjs'
import { friendTools, makerTools, shopperTools, startTools } from '../public/agent.js'
import { COPY, HOME } from '../public/where.js'
const read = f => readFileSync(f, 'utf8')

test('only our own public pages are ever mentioned', () => {
  assert.ok(pages().length > 0)
  for (const p of pages()) assert.ok(p.startsWith(`${HOME}/`) && !/[#?]/.test(p), p)
  assert.ok(read('public/robots.txt').includes(`Sitemap: ${HOME}/sitemap.xml`))
})
test('what chat apps show for a link gives away only the theme, and doesn’t point anywhere (if not, run: npm run previews)', () => {
  const page = read('public/index.html')
  assert.match(page, /og:title" content="Gift list"/); assert.doesNotMatch(page, /property="og:url|rel="canonical"/) // some phones would share that address instead, and lose the list
  for (const [f, text] of Object.entries(made())) { assert.equal(read(f), text, f); if (f.endsWith('.html')) { assert.match(text, /noindex/); assert.match(text, new RegExp(`og:image:alt" content="${text.match(/og:title" content="([^"]+)/)[1]}, beside`)); // the words in the picture, for people who can't see it
    assert.doesNotMatch(text, /property="og:url|rel="canonical"/) } }
  for (const [f, w, h] of [...pictures().map(f => [f, 1200, 630]), ['icon.png', 180, 180]]) { const png = readFileSync(`public/previews/${f}`); assert.deepEqual([png.readUInt32BE(16), png.readUInt32BE(20)], [w, h], f); assert.ok(png.length < 300_000, f) }
  for (const f of ['index.html', 'how-it-works.html', 'nerds.html', ...pictures().filter(p => p !== 'general.png').map(p => p.replace('png', 'html'))]) assert.ok(existsSync(`public${read(`public/${f}`).match(/og:image" content="https:\/\/[^/]+([^"]+)"/)[1]}`), f)
  assert.ok(read('public/app.js').includes(page.match(/<title>(.+)<\/title>/)[1]))
})
// These used to be at the foot of every list. Each is a promise, or a limit people should know about.
test('how it works says who runs this, what can be seen, and what happens when things go wrong', () => {
  const page = read('public/how-it-works.html')
  for (const [about, said] of Object.entries({ 'who runs it': /run by Noraa Consulting/, 'the link': /a part that browsers never send to websites/, 'who to send it to': /works like a house key/, 'no earnings': /earn nothing from what people buy/, 'links left alone': /exactly the ones that were pasted in/,
    'pictures': /We don’t keep the pictures/, 'why some shops have no picture': /we never look them up ourselves/, 'what shops see': /someone’s device looked at a product/, 'what we see': /when a list is opened or changed, and roughly how big it is/, 'what Cloudflare sees': /visitors’ internet addresses/, 'what visitors see': /see when lists changed, but not what they say/,
    'visitors’ pieces': /up to 5&nbsp;MB/, 'the switch': /there’s a switch for it/, 'signing': /We also sign each part/, 'no internet': /Changes wait on your device, scrambled/, 'who was first': /first one to reach us gets it/,
    'meeting points': /used only when we can’t be reached/, 'a file': /save a list as a file/, 'closing': /It’s for good/, 'what closing leaves': /Scrambled copies that other people’s devices already hold may stay/ })) assert.match(page, said, about)
  assert.ok(page.includes(`href="${COPY}"`)); assert.match(page, /id="private"/)
})
test('the search engine key file holds its own name', () => { assert.equal(read(`public/${key()}.txt`), key()); assert.deepEqual(message(pages()).urlList, pages()) })
test('the lists of skills match the skills (if not, run: npm run listings)', () => { for (const [f, text] of Object.entries(listings())) assert.equal(read(f), text, f) })
test('the skill names every tool the page has, and no others', () => {
  const page = { occasions: ['general'] }, real = new Set([startTools, makerTools, friendTools, shopperTools].flatMap(f => f(page)).map(t => t.name))
  const told = new Set([...read('public/.well-known/agent-skills/gift-list/SKILL.md').matchAll(/`([a-z]+(?:_[a-z]+)+)`/g)].map(m => m[1]).filter(n => n !== 'not_done'))
  assert.deepEqual([...told].sort(), [...real].sort())
})
test('tools stay within what browsers suggest', () => {
  for (const t of [startTools, makerTools, friendTools, shopperTools].flatMap(f => f({ occasions: ['general'] }))) {
    assert.ok(t.name.length <= 30 && t.description.length <= 500, t.name)
    for (const [k, v] of Object.entries(t.inputSchema.properties)) assert.ok(k.length <= 30 && v.description.length <= 150, `${t.name}.${k}`)
  }
})
test('the copy on GitHub stays out of search results, and the main site doesn’t', () => {
  const out = mkdtempSync(join(tmpdir(), 'gift-list-copy-'))
  try {
    execFileSync('node', ['scripts/copy-site.mjs', out])
    for (const f of ['index.html', 'how-it-works.html', 'nerds.html']) { assert.match(read(`${out}/${f}`), /Content-Security-Policy[\s\S]*<meta name="robots" content="noindex">/); assert.doesNotMatch(read(`public/${f}`), /noindex/) }
    for (const f of ['robots.txt', 'sitemap.xml', 'llms.txt', `${key()}.txt`, '.well-known']) assert.ok(!existsSync(join(out, f)), f)
    assert.ok(existsSync(`${out}/themes/christmas-snow/header.svg`))
  } finally { rmSync(out, { recursive: true, force: true }) }
})
