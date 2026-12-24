// Many smaller shops run on Shopify, which lets any web page ask for a product's details.
// So the list maker's own browser asks the shop once, when the gift is added. Our server isn't involved.
const pictureHost = 'https://cdn.shopify.com'
const productIn = path => path.match(/\/products\/([\w%-]+)/)?.[1]

export const shopify = ({ name, host }) => ({
  name,
  owns: h => h === host || h === `www.${host}`,
  async ask(url) {
    const get = path => fetch(`https://${host}/products/${path}`, { credentials: 'omit', referrerPolicy: 'no-referrer', signal: AbortSignal.timeout(6000) })
    const product = productIn(url.pathname)
    if (!product) return null
    let res = await get(`${product}.js`)
    if (!res.ok) { // the product may have been renamed: its page leads to the new name
      const now = productIn(new URL((await get(product)).url).pathname)
      if (!now || now === product) return null
      res = await get(`${now}.js`)
      if (!res.ok) return null
    }
    const p = await res.json()
    const chosen = p.variants?.find(v => String(v.id) === url.searchParams.get('variant')) // such as a colour
    const found = chosen?.featured_image?.src ?? p.featured_image
    const picture = found ? new URL(found, pictureHost) : null
    picture?.searchParams.set('width', '500')
    return { name: String(p.title ?? '').trim(), picture: picture?.origin === pictureHost ? picture.href : '' }
  },
  askHost: `https://${host}`,
  pictureHost,
  anonymous: true,
})
