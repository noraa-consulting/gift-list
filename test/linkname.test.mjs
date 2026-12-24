import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { linkReader, tidyLink } from '../public/linkname.js'
import { shops } from '../public/shops/index.js'
import { shopify } from '../public/shops/shopify.js'

const { askShop, canAsk, nameFromLink, pictureTip, pictureUrl } = linkReader(shops)

const cases = {
  'https://www.amazon.com/Lodge-Cast-Iron-Skillet/dp/B00006JSUA/ref=sr_1_1?keywords=pan': 'Lodge Cast Iron Skillet',
  'https://www.amazon.com/dp/B00006JSUA': '',
  'https://www.amazon.com/gp/product/B00006JSUA': '',
  'https://www.amazon.com/gp/product/B00006JSUA/ref=ox_sc_act_title_1?smid=ATVPDKIKX0DER&psc=1': '',
  'https://www.amazon.com/gp/product/B00006JSUA/ref=ppx_yo_dt_b_asin_title_o00_s00?ie=UTF8&psc=1': '',
  'https://www.amazon.com/gp/aw/d/B00006JSUA/ref=tmm_hrd_swatch_0': '',
  'https://www.amazon.com/dp/B00006JSUA/ref=cm_sw_r_cp_api_i_dl_ABC?_encoding=UTF8': '',
  'https://www.amazon.com/dp/B00006JSUA/ref%3Dcm_sw_r_cp_api': '',
  'https://www.amazon.com/exec/obidos/ASIN/B00006JSUA/ref=nosim/some-shop-20': '',
  'https://www.amazon.co.uk/-/en/Lodge-Cast-Iron-Skillet/dp/B00006JSUA/ref=sr_1_1': 'Lodge Cast Iron Skillet',
  'https://www.amazon.com/Lodge-Cast-Iron-Skillet/gp/product/B00006JSUA/ref=ox_sc': 'Lodge Cast Iron Skillet',
  'https://www.amazon.com/sspa/click?ie=UTF8&spc=abc&url=%2FLodge-Cast-Iron-Skillet%2Fdp%2FB00006JSUA%2Fref%3Dsr_1_1_sspa%3Fkeywords%3Dpan': 'Lodge Cast Iron Skillet',
  'https://www.amazon.com/-/es/dp/B00006JSUA/ref=sr_1_1': '',
  'https://www.amazon.com/-/dp/B00006JSUA': '',
  'https://a.co/d/0aBcDeF': '',
  'https://www.etsy.com/listing/123456789/handmade-wool-socks?ref=x': 'Handmade wool socks',
  'https://www.walmart.com/ip/Mainstays-Glass-Teapot/123456789': 'Mainstays Glass Teapot',
  'https://www.target.com/p/men-s-crew-socks-6pk/-/A-12345678': 'Men’s crew socks 6pk',
  'https://www.target.com/p/lego-sunflowers-building-toy-set-40524/-/A-89211146?preselect=1#lnk=sametab': 'Lego sunflowers building toy set 40524',
  'https://www.target.com/p/men-39-s-new-hybrid-dress-socks-2pk-goodfellow-38-co-8482-black/-/A-94899051': 'Men’s new hybrid dress socks 2pk goodfellow & co black',
  'https://www.target.com/p/16oz-stoneware-you-39-re-awesome-mug-cream-threshold-8482/-/A-76198426': '16oz stoneware you’re awesome mug cream threshold',
  'https://www.target.com/p/12-8-fl-oz-stoneware-maribelle-scallop-mug-white-threshold-8482/-/A-95104720': '12.8 fl oz stoneware maribelle scallop mug white threshold',
  'https://www.target.com/p/slim-jeans-size-38-black/-/A-12345678': 'Slim jeans size 38 black',
  'https://www.target.com/p/-/A-89211146': '',
  'https://www.target.com/p/A-89211146': '',
  'https://www.target.com/': '',
  'https://www.bestbuy.com/site/sony-wireless-headphones-black/6505727.p?skuId=6505727': 'Sony wireless headphones black',
  'https://www.ikea.com/us/en/p/billy-bookcase-white-00263850/': 'Billy bookcase white',
  'https://www.bestbuy.com/product/sony-wh-1000xm4c-wireless-noise-cancelling-headphones-m4-2nd-gen-black/J7XSRH5447/sku/6689199': 'Sony wh 1000xm4c wireless noise cancelling headphones m4 2nd gen black',
  'https://www.bestbuy.com/product/bose-quietcomfort-headphones-black/J7C5V6W79Y': 'Bose quietcomfort headphones black',
  'https://www.bestbuy.com/site/6505727.p?skuId=6505727': '',
  'https://www.bestbuy.com/site/searchpage.jsp?st=headphones': '',
  'https://shop.example.com/products/teapot': 'Teapot',
  'https://shop.example.com/collections/kitchen/products/blue-teapot?variant=1': 'Blue teapot',
  'https://www.ebay.com/itm/123456789012': '',
  'https://example.com/': '',
  'https://example.com/caf%C3%A9-cr%C3%A8me-mug.html': 'Café crème mug',
  'https://example.com/%E0%A4%A': '',
  'javascript:alert(1)//products/blue-teapot': '',
  'not a link': '',
}
for (const [link, name] of Object.entries(cases)) test(`name from ${link.slice(0, 60)}`, () => assert.equal(nameFromLink(link), name))
test('very long names are cut between words', () => assert.ok(nameFromLink('https://e.com/products/' + 'blue-teapot-'.repeat(40)).length <= 110))
test('finds the link in shared text', () => {
  assert.equal(tidyLink(' Look at this! https://e.com/a-b '), 'https://e.com/a-b')
  assert.equal(tidyLink('www.e.com/a-b'), 'https://www.e.com/a-b')
  assert.equal(tidyLink('wool socks'), 'wool socks')
})
test('finds Amazon pictures, and only for Amazon', () => {
  const picture = 'https://m.media-amazon.com/images/P/B00006JSUA.01._SCLZZZZZZZ_.jpg'
  for (const path of ['Lodge-Pan/dp/B00006JSUA/ref=sr_1_1', 'dp/B00006JSUA?th=1', 'gp/product/B00006JSUA/ref=ox', 'gp/aw/d/b00006jsua', 'exec/obidos/ASIN/B00006JSUA/x-20', 'sspa/click?url=%2FPan%2Fdp%2FB00006JSUA%2Fref%3Dsr']) assert.equal(pictureUrl('https://www.amazon.co.uk/' + path), picture, path)
  for (const link of ['https://amazon.evil.example.com.test/dp/B00006JSUA', 'https://notamazon.com/dp/B00006JSUA', 'https://www.amazon.com/gift-cards', 'https://a.co/d/0aBcDeF', 'https://www.target.com/p/teapot/-/A-89211146', 'nope']) assert.equal(pictureUrl(link), '', link)
})
test('finds Best Buy pictures when the link has the product number', () => {
  const picture = 'https://pisces.bbystatic.com/image2/BestBuy_US/images/products/6689/6689199_sd.jpg;maxHeight=500;maxWidth=500'
  for (const path of ['product/sony-headphones/J7XSRH5447/sku/6689199', 'product/sony-headphones/J7XSRH5447/sku/6689199/openbox?condition=good', 'site/sony-headphones/6689199.p?skuId=6689199', 'site/6689199.p', 'product/sony-headphones/J7XSRH5447?skuId=6689199']) assert.equal(pictureUrl('https://www.bestbuy.com/' + path), picture, path)
  assert.match(pictureTip('https://www.bestbuy.com/product/bose-headphones/J7C5V6W79Y'), /sku/)
  for (const link of ['https://www.bestbuy.com/product/x/J7X/sku/6689199', 'https://www.target.com/p/teapot/-/A-89211146', 'https://example.com/x', 'nope']) assert.equal(pictureTip(link), '', link)
  for (const link of ['https://www.bestbuy.com/product/bose-headphones/J7C5V6W79Y', 'https://notbestbuy.com/site/6689199.p', 'https://www.bestbuy.com/site/shop/top-headphones']) assert.equal(pictureUrl(link), '', link)
})
test('a new shop only needs its own rules', () => {
  const madeUp = { name: 'Shop', owns: host => host === 'shop.test', title: parts => [parts[1], 'mug'], picture: url => `https://pictures.test/${url.searchParams.get('id')}.jpg` }
  const reader = linkReader([madeUp])
  assert.equal(reader.nameFromLink('https://shop.test/x/blue?id=7'), 'Blue mug')
  assert.equal(reader.pictureUrl('https://shop.test/x/blue?id=7'), 'https://pictures.test/7.jpg')
  assert.equal(reader.nameFromLink('https://other.test/products/blue-teapot'), 'Blue teapot')
  assert.equal(linkReader([{ ...madeUp, title() { throw new Error('bug') } }]).nameFromLink('https://shop.test/x'), '')
})
test('asks Shopify shops for the name and picture', async () => {
  const real = globalThis.fetch, asked = []
  const reader = linkReader([shopify({ name: 'Socks', host: 'socks.test' })])
  const product = { title: 'Red Socks', featured_image: '//cdn.shopify.com/s/red.png?v=1', variants: [{ id: 5, featured_image: { src: 'https://cdn.shopify.com/s/blue.png?v=2' } }] }
  globalThis.fetch = async (url, options) => {
    asked.push([url, options.credentials])
    if (url.endsWith('/products/red.js')) return Response.json(product)
    if (url.endsWith('/products/odd.js')) return Response.json({ title: 'Odd', featured_image: 'https://elsewhere.test/x.png' })
    if (url.endsWith('.js')) return new Response('', { status: 404 })
    return { url: url.endsWith('/old') ? 'https://socks.test/products/red' : url }
  }
  try {
    assert.deepEqual(await reader.askShop('https://www.socks.test/collections/all/products/red?x=1'), { name: 'Red Socks', picture: 'https://cdn.shopify.com/s/red.png?v=1&width=500' })
    assert.equal((await reader.askShop('https://socks.test/products/red?variant=5')).picture, 'https://cdn.shopify.com/s/blue.png?v=2&width=500')
    assert.equal((await reader.askShop('https://socks.test/products/old')).name, 'Red Socks')
    assert.equal((await reader.askShop('https://socks.test/products/odd')).picture, '')
    assert.equal(await reader.askShop('https://socks.test/products/gone'), null)
    assert.equal(await reader.askShop('https://socks.test/about'), null)
    assert.ok(asked.every(([url, cookies]) => url.startsWith('https://socks.test/') && cookies === 'omit'))
    asked.length = 0
    for (const link of ['https://notsocks.test/products/red', 'https://www.amazon.com/dp/B00006JSUA', 'nope']) assert.equal(await reader.askShop(link), null)
    assert.equal(asked.length, 0)
  } finally { globalThis.fetch = real }
  assert.ok(canAsk('https://darntough.com/products/x') && !canAsk('https://www.amazon.com/dp/B00006JSUA') && !canAsk('nope'))
})
test('the page may contact exactly the shops that need it', () => {
  const headers = readFileSync(new URL('../public/_headers', import.meta.url), 'utf8')
  const allowed = rule => headers.match(new RegExp(`${rule} ([^;]*)`))[1].split(' ').filter(s => s.startsWith('http')).sort()
  const needed = key => [...new Set(shops.map(s => s[key]).filter(Boolean))].sort()
  assert.deepEqual(allowed('img-src'), needed('pictureHost'))
  assert.deepEqual(allowed('connect-src'), needed('askHost'))
})
