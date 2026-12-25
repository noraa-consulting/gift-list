import { wordsIn } from '../../public/linkname.js'

const pictureHost = 'https://pisces.bbystatic.com'

// Links look like /product/sony-headphones-black/J7XSRH5447/sku/6689199, or on older pages /site/sony-headphones-black/6505727.p
// No price: it isn't in the link, and we found no way for a web page to ask Best Buy for it. See “Shops” in DESIGN.md.
export default {
  name: 'Best Buy',
  owns: host => /(^|\.)bestbuy\.com$/.test(host),
  title(parts) {
    const product = parts.indexOf('product')
    if (product >= 0) return wordsIn(parts[product + 1] ?? '', { codes: true }) // numbers here are usually the model
    return wordsIn(parts[parts.findIndex(p => /^\d+\.p$/.test(p)) - 1] ?? '', { codes: true }).filter(w => w !== 'site')
  },
  // Pictures are filed under the product number. Some newer links leave it out, and those get a drawing.
  // This isn't a documented feature, so it could stop working.
  picture(url) {
    const number = url.pathname.match(/\/sku\/(\d{7,8})(?=\/|$)/)?.[1] ?? url.pathname.match(/\/(\d{7,8})\.p$/)?.[1] ?? url.searchParams.get('skuId')?.match(/^\d{7,8}$/)?.[0]
    return number ? `${pictureHost}/image2/BestBuy_US/images/products/${number.slice(0, 4)}/${number}_sd.jpg;maxHeight=500;maxWidth=500` : ''
  },
  pictureTip: 'This Best Buy link doesn’t include the product’s number (its SKU), so we’ll show a drawing. A link with “sku” and a number near the end gets a picture.',
  pictureHost,
}
