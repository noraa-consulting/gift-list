import { wordsIn } from '../../public/linkname.js'

// Links look like /saudi-en/buy-ginger-soft-checkered-tassel-scarf/ZD2658EF1F72864CADA3DZ/p/
// No picture or price: they aren't in the link, and Namshi doesn't let other sites read its pages.
export default {
  name: 'Namshi',
  owns: host => /(^|\.)namshi\.com$/.test(host),
  // The name comes before the product's number, and usually starts with "buy".
  title(parts) {
    const p = parts.lastIndexOf('p')
    return p > 1 ? wordsIn(parts[p - 2].replace(/^buy-/, ''), { codes: true }) : []
  },
}
