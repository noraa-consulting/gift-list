import { wordsIn } from '../../public/linkname.js'

const pictureHost = 'https://store.storeimages.cdn-apple.com'

// Links look like /shop/product/mkf84ll/a/wrist-strap-crisp-blue or /shop/buy-airpods/airpods-pro-3-red
// No price: it isn’t in the link, and Apple doesn’t let other sites read its pages.
export default {
  name: 'Apple',
  owns: host => /(^|\.)apple\.com(\.cn)?$/.test(host),
  title(parts) {
    const p = parts.indexOf('product'), buy = parts.findIndex(w => w.startsWith('buy-'))
    const slug = p >= 0 ? parts[p + 3] : buy >= 0 ? parts[buy + 1] : ''
    return wordsIn(slug ?? '')
  },
  // Pictures are filed under the part number without its last two letters, which say the country.
  picture(url) {
    const code = url.pathname.match(/\/shop\/product\/([a-z0-9]{5})[a-z]{2}(?=\/|$)/i)?.[1]
    return code ? `${pictureHost}/1/as-images.apple.com/is/${code.toUpperCase()}?wid=600&hei=600&fmt=jpeg&qlt=90` : ''
  },
  pictureHost,
  anonymous: true,
}
