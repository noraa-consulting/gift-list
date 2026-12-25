// Some shops let any web page read their product pages. Most of those pages describe the product in a standard form meant for
// search engines (schema.org's Product, as JSON-LD), so its name, picture and price can be read from there.
// The list maker's own browser asks, when a gift is added or changed. Our server isn't involved.
import { asPrice } from './price.js'

const flat = x => [x].flat(Infinity).filter(Boolean), is = (x, type) => flat(x?.['@type']).some(t => type.test(t))
const symbols = { amp: '&', quot: '"', apos: "'", lt: '<', gt: '>', nbsp: ' ', reg: '®', trade: '™', copy: '©', deg: '°', rsquo: '’', lsquo: '‘', ldquo: '“', rdquo: '”', ndash: '–', mdash: '—', eacute: 'é' }
const symbol = n => (n > 31 && n < 0x110000 ? String.fromCodePoint(n) : ' ')
const unescaped = s => String(s ?? '').replace(/&amp;/g, '&').replace(/&(#x[\da-f]{1,6}|#\d{1,7}|\w{2,8});/gi, (all, c) => symbols[c.toLowerCase()] ?? (c[0] === '#' ? symbol(/^#x/i.test(c) ? parseInt(c.slice(2), 16) : Number(c.slice(1))) : all))
// Everything the page says about itself, including what's grouped under "@graph". Parts that are broken are left out.
function* described(html) {
  for (const [, json] of html.matchAll(/<script[^>]*type=["']?application\/ld\+json["']?[^>]*>([\s\S]*?)<\/script>/gi)) {
    const text = json.replace(/[\u0000-\u001f]+/g, ' ').trim()
    for (const t of [text, text.slice(0, -1)]) { // some shops leave one bracket too many at the end
      try { for (const x of flat(JSON.parse(t))) yield* [x, ...flat(x['@graph'])]; break } catch { /* not readable */ }
    }
  }
}
// The one price of everything on offer, or '' when there are several and we can't tell which one is meant.
function priceIn(product) {
  const priced = o => o.price ?? o.lowPrice ?? flat(o.priceSpecification)[0]?.price
  const offers = [product, ...flat(product.hasVariant)].flatMap(p => flat(p.offers)).flatMap(o => (o.offers ? flat(o.offers) : o)).filter(o => priced(o) !== undefined), all = new Set(offers.map(o => {
    const spec = flat(o.priceSpecification)[0] ?? {}
    if (o.lowPrice !== undefined && String(o.lowPrice) !== String(o.highPrice ?? o.lowPrice)) return ''
    return asPrice(priced(o), o.priceCurrency ?? spec.priceCurrency)
  }))
  return all.size === 1 ? [...all][0] : ''
}
// Without that, the tags meant for chat previews give a name and picture, and some shops mark the price the same way.
function preview(html, pictureHosts) {
  const tags = [...html.matchAll(/<meta\s[^>]*>/gi)].map(([t]) => ({ is: t.match(/(?:property|itemprop)=["']([^"']+)/i)?.[1], says: unescaped(t.match(/content="([^"]*)/i)?.[1]) }))
  const all = is => [...new Set(tags.filter(t => t.is === is).map(t => t.says))], [name] = all('og:title'), picture = all('og:image').find(p => flat(pictureHosts).some(h => p.startsWith(`${h}/`)))
  const prices = all('price'), currencies = all('priceCurrency')
  return name && picture ? { name: name.trim(), picture, price: prices.length === 1 && currencies.length === 1 ? asPrice(prices[0], currencies[0]) : '' } : null
}
export function read(html, pictureHosts) {
  const all = [...described(html)], product = all.find(x => is(x, /(^|\/)Product$/)) ?? all.find(x => is(x, /(^|\/)ProductGroup$/))
  if (!product) return preview(html, pictureHosts)
  const pictures = [product, ...flat(product.hasVariant)].flatMap(p => flat(p.image)).map(i => unescaped(typeof i === 'string' ? i : i.url ?? i.contentUrl).replace(/^(https?:)?\/\//, 'https://'))
  return { name: unescaped(product.name).replace(/\s+/g, ' ').trim(), picture: pictures.find(p => flat(pictureHosts).some(h => p.startsWith(`${h}/`))) ?? '', price: priceIn(product) }
}
// For a shop's `ask`. `isProduct` keeps us from asking about pages that aren't products, and `better` can swap a picture's address for a smaller one.
export const askPage = (isProduct, pictureHosts, better = picture => picture) => async url => {
  if (!isProduct(url)) return null
  // A copy the browser kept from an earlier visit can say that only some other site may read it, so always get a new one.
  const res = await fetch(url.origin + url.pathname + url.search, { cache: 'no-store', credentials: 'omit', referrerPolicy: 'no-referrer', signal: AbortSignal.timeout(8000) })
  const said = res.ok ? read(await res.text(), pictureHosts) : null
  return said && { ...said, picture: better(said.picture) }
}
