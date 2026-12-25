import { wordsIn } from '../../public/linkname.js'

const pictureHost = 'https://cdn.fcglcdn.com'

// Links look like /intelliskills/intelliskills-handwriting-magic-practice-workbook-set-english/11581319/product-detail
// No price: it isn't in the link. FirstCry lets other sites read its pages, but they don't give the price in the standard form we can read.
export default {
  name: 'FirstCry',
  owns: host => /(^|\.)firstcry\.com$/.test(host),
  title(parts) {
    const end = parts.indexOf('product-detail')
    return end >= 2 ? wordsIn(parts[end - 2], { codes: true }) : []
  },
  // Pictures are filed under the product's number.
  picture(url) {
    const number = url.pathname.match(/\/(\d+)\/product-detail\/?$/)?.[1]
    return number ? `${pictureHost}/brainbees/images/products/438x531/${number}a.jpg` : ''
  },
  pictureHost,
  anonymous: true,
}
