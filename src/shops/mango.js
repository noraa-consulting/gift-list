import { wordsIn } from '../../public/linkname.js'

// Links look like /us/en/p/teen/boy/sweaters/striped-polo-neck-sweatshirt/37096007/92/00
// No picture: the link has the product and colour numbers, but not which photo number Mango uses, and that differs between products.
// No price: it isn't in the link, and Mango doesn't let other sites read its pages.
export default {
  name: 'Mango',
  owns: host => /^((www|shop)\.)?mango\.com$/.test(host),
  // The name comes just before the product's number.
  title(parts) {
    const number = parts.findIndex(p => /^\d{8}$/.test(p))
    return number > 0 ? wordsIn(parts[number - 1]) : []
  },
}
