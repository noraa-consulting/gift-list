import { wordsIn } from '../../public/linkname.js'

// Links look like /Bedding-Bath/Martina-Comforter-Set/40524497/product.html
// No picture or price: they aren't in the link, and Bed Bath & Beyond didn't answer our request, so we couldn't check for another way.
export default {
  name: 'Bed Bath & Beyond',
  owns: host => /(^|\.)bedbathandbeyond\.com$/.test(host),
  title(parts) {
    return parts.at(-1) === 'product.html' && parts.length >= 3 ? wordsIn(parts.at(-3)) : []
  },
}
