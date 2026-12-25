// Many shops run on Shopify, which lets any web page ask for a product's details.
// So the list maker's own browser asks the shop once, when the gift is added. Our server isn't involved.
import { asPrice } from './price.js'

const pictureHost = 'https://cdn.shopify.com'
const productIn = path => path.match(/\/products\/([\w%-]+)/)?.[1]

// `host` is the address without www. If the shop only answers at www, say so with `at`, such as 'www.example.com'.
export const shopify = ({ name, host, at = host }) => ({
  name,
  owns: h => h === host || h === `www.${host}`,
  async ask(url) {
    const get = path => fetch(`https://${at}/products/${path}`, { credentials: 'omit', referrerPolicy: 'no-referrer', signal: AbortSignal.timeout(6000) })
    const product = productIn(url.pathname)
    if (!product) return null
    let res = await get(`${product}.json`)
    if (!res.ok) { // the product may have been renamed: its page leads to the new name
      const now = productIn(new URL((await get(product)).url).pathname)
      if (!now || now === product) return null
      res = await get(`${now}.json`)
      if (!res.ok) return null
    }
    const { product: p } = await res.json()
    const wanted = url.searchParams.get('variant'), variants = p.variants ?? []
    const chosen = variants.find(v => String(v.id) === wanted) // such as a colour
    const found = p.images?.find(i => chosen?.image_id && i.id === chosen.image_id)?.src ?? p.image?.src
    const picture = found ? new URL(found, pictureHost) : null
    picture?.searchParams.set('width', '500')
    // Without a chosen one, a price is only certain if they all cost the same.
    const priced = chosen ? [chosen] : variants, prices = new Set(priced.map(v => asPrice(v.price, v.price_currency)))
    return { name: String(p.title ?? '').trim(), picture: picture?.origin === pictureHost ? picture.href : '', price: prices.size === 1 ? [...prices][0] : '' }
  },
  askHost: `https://${at}`,
  pictureHost,
  anonymous: true,
})
