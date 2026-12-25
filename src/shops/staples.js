import { wordsIn } from '../../public/linkname.js'

// Links look like /hammermill-copy-plus-8-5-x-11-copy-paper-20-lbs-92-brightness-5000-sheets-carton-105007/product_122374
// No picture or price: they aren't in the link, and Staples doesn't let other sites read its pages.
export default {
  name: 'Staples',
  owns: host => /(^|\.)staples\.com$/.test(host),
  title(parts) {
    const item = parts.findIndex(p => /^product_\w+$/i.test(p))
    return item > 0 ? wordsIn(parts[item - 1]) : [] // the number at the end of the name is Staples' own
  },
}
