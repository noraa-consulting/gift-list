// Every shop is checked against its own examples, in test/shops/. No real shop is contacted: `answers` stands in for them.
import test from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { linkReader } from '../public/linkname.js'
import { shops as listed } from '../src/shops/index.js'
import { asPrice } from '../src/shops/price.js'
import { hosts, made, table } from '../scripts/shops.mjs'

const helpers = ['index.js', 'microsoft-store.js', 'page.js', 'price.js', 'shopify.js']
// SHOPS=ebay,etsy checks only those, also before they're listed.
const only = process.env.SHOPS?.split(',').map(s => `${s}.js`), files = only ?? readdirSync('src/shops').filter(f => !helpers.includes(f))
const shops = only ? await Promise.all(files.map(async f => (await import(`../src/shops/${f}`)).default)) : listed, reader = linkReader(shops)
const secure = h => /^https:\/\/[a-z0-9-]+(\.[a-z0-9-]+)+$/.test(h)

test('every shop file is listed once, and has examples', { skip: !!only }, async () => {
  const index = readFileSync('src/shops/index.js', 'utf8'), found = await Promise.all(files.map(async f => (await import(`../src/shops/${f}`)).default))
  assert.deepEqual(files.filter(f => !index.includes(`'./${f}'`) || !existsSync(`test/shops/${f.replace('.js', '.mjs')}`)), [])
  assert.deepEqual(found.filter(s => shops.filter(x => x === s).length !== 1).map(s => s.name), [])
  assert.equal(shops.length, files.length)
  assert.equal(new Set(shops.map(s => s.name)).size, shops.length)
})
// A rule of the project, in CLAUDE.md: "// No picture or price: why". Shops made by a helper are held to it too.
test('every shop file says what it leaves out, and why', async () => {
  for (const file of files) {
    const { links } = (await import(`./shops/${file.replace('.js', '.mjs')}`)).default, gives = what => links.some(l => l[what] || l.says?.[what])
    const said = [...readFileSync(`src/shops/${file}`, 'utf8').matchAll(/^\s*\/\/ No ((?:(?:, | or )?(?:name|picture|price))+): .{20,}/gm)].flatMap(m => m[1].split(/, | or /))
    assert.deepEqual(said.sort(), ['name', 'picture', 'price'].filter(w => !gives(w)), `${file}: what its comments say is missing, then what its examples show is missing`)
  }
})
test('the page’s file and its security rules match the shops', { skip: !!only }, async () => {
  for (const [file, text] of Object.entries({ ...await made(), 'docs/shops.md': await table() })) assert.equal(readFileSync(file, 'utf8'), text, `${file} is out of date. Run: npm run shops`)
  assert.ok([...hosts('pictureHost'), ...hosts('askHost')].every(secure), 'only whole https addresses, with no paths or stars')
})
test('prices are written the way people write them, or left out', () => {
  for (const [given, want] of [[['24.95', 'USD'], '$24.95'], [[1200, 'USD'], '$1,200'], [['8.5', 'EUR'], '€8.50'], [[1980, 'JPY'], '¥1,980'], [[199, 'PLN'], 'PLN 199']]) assert.equal(asPrice(...given), want)
  for (const odd of [[0, 'USD'], [-1, 'USD'], ['', 'USD'], ['12,50', 'EUR'], [5], [5, 'dollars'], [NaN, 'USD'], [null, 'USD']]) assert.equal(asPrice(...odd), '')
})

for (const file of files.filter(f => existsSync(`test/shops/${f.replace('.js', '.mjs')}`))) {
  const shop = (await import(`../src/shops/${file}`)).default, { links, others = [], answers = {} } = (await import(`./shops/${file.replace('.js', '.mjs')}`)).default
  test(`${shop.name}: its links`, async () => {
    assert.ok(links.length)
    for (const { link, name = '', picture = '', says } of links) {
      assert.deepEqual(shops.filter(s => s.owns(new URL(link).hostname)).map(s => s.name), [shop.name], `${link} belongs to this shop alone`)
      assert.equal(reader.nameFromLink(link), name, link)
      assert.equal(reader.pictureUrl(link), picture, link)
      if (picture) assert.ok([shop.pictureHost].flat().some(h => picture.startsWith(`${h}/`)), `${picture} isn't at the shop's pictureHost`)
      if (!shop.ask) { assert.equal(says, undefined, `${shop.name} can't be asked`); continue }
      const real = globalThis.fetch
      globalThis.fetch = async (url, options = {}) => {
        const { origin } = new URL(url)
        assert.ok([shop.askHost].flat().includes(origin), `asked ${origin}, which isn't its askHost`)
        assert.ok(options.credentials === 'omit' && options.referrerPolicy === 'no-referrer' && options.signal, 'asks without cookies, without saying who is asking, and with a time limit')
        return url in answers ? (typeof answers[url] === 'string' ? new Response(answers[url]) : Response.json(answers[url])) : new Response('', { status: 404 })
      }
      try { assert.deepEqual(await reader.askShop(link), says ?? null, link) } finally { globalThis.fetch = real }
      if (says?.picture && !picture) assert.equal(reader.pictureOf({ url: link, picture: says.picture }), says.picture, 'its picture may be shown')
    }
  })
  test(`${shop.name}: nobody else’s links`, () => {
    const [{ link }] = links, host = new URL(link).hostname
    for (const h of [`${host}.example.com`, `not${host.replace(/^www\./, '')}`, 'example.com', ...others]) assert.ok(!shop.owns(h), h)
  })
}
