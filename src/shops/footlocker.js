import { wordsIn } from '../../public/linkname.js'

const pictureHost = 'https://images.footlocker.com'

// Links look like /product/nike-air-force-1-qs-mens/R1940600.html, or /product/~/R1940600.html
// No price: it isn't in the link, and Foot Locker doesn’t let other sites read its pages.
export default {
  name: 'Foot Locker',
  owns: host => /(^|\.)footlocker\.com$/.test(host),
  title(parts) {
    const name = parts[0] === 'product' && parts[parts[1] === 'model' ? 2 : 1]
    return name ? wordsIn(name) : []
  },
  // Pictures are filed under the product number. "model" links have a different number.
  picture(url) {
    const number = url.pathname.match(/^\/product\/(?!model\/)[^/]+\/([A-Z0-9]+)\.html$/)?.[1]
    return number ? `${pictureHost}/is/image/EBFL2/${number}?wid=500&fmt=jpg` : ''
  },
  pictureHost,
}
