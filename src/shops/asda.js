import { wordsIn } from '../../public/linkname.js'

// Links look like /groceries/product/whole-milk/asda-british-whole-milk-6-pints/166460
// No picture or price: they aren't in the link, and Asda turned our questions away, so we couldn't check for a way to ask.
export default {
  name: 'Asda',
  owns: host => /(^|\.)asda\.com$/.test(host),
  title(parts) {
    return parts.includes('product') ? wordsIn(parts.at(-2)) : []
  },
}
