import { wordsIn } from '../../public/linkname.js'

// Links look like /en-us/shop/product/the-row/clothing/round-neck/jayad-cashmere-sweater/1647597357670965
// No picture or price: they aren’t in the link, and Net-a-Porter doesn’t let other sites read its pages.
export default {
  name: 'Net-a-Porter',
  owns: host => /(^|\.)net-a-porter\.com$/.test(host),
  // The maker comes right after "product", and the thing's name just before the number at the end.
  title(parts) {
    const at = parts.indexOf('product')
    return at >= 0 && parts.length > at + 3 ? [...wordsIn(parts[at + 1]), ...wordsIn(parts.at(-2))] : []
  },
}
