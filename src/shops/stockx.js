const pictureHost = 'https://images.stockx.com'

// Links look like /air-jordan-1-high-og-black-white, sometimes with a language first, such as /en-gb/
// No price: it isn't in the link, and we found no way for a web page to ask StockX for it. See “Shops” in DESIGN.md.
export default {
  name: 'StockX',
  owns: host => /(^|\.)stockx\.com$/.test(host),
  // Pictures are named after the product, with capitals: Air-Jordan-1-High-OG-Black-White-Product.jpg
  // Some are named differently. Those aren't found, and get a drawing.
  picture(url) {
    const product = url.pathname.match(/^\/(?:[a-z]{2}(?:-[a-z]{2})?\/)?([a-z0-9]+(?:-[a-z0-9]+)+)\/?$/)?.[1]
    if (!product) return ''
    const name = product.split('-').map(w => w === 'og' ? 'OG' : w.charAt(0).toUpperCase() + w.slice(1)).join('-')
    return `${pictureHost}/images/${name}-Product.jpg`
  },
  pictureHost,
  anonymous: true,
}
