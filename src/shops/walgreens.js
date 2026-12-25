import { wordsIn } from '../../public/linkname.js'

// Links look like /store/c/walgreens-adults-multivitamin-tablets-(200-days)/ID=prod6377739-product
// No picture or price: they aren't in the link, and Walgreens' product pages didn't answer us, so we couldn't check.
export default {
  name: 'Walgreens',
  owns: host => /(^|\.)walgreens\.com$/.test(host),
  title(parts) {
    const at = parts.indexOf('c')
    return at >= 0 && parts[at + 1] ? wordsIn(parts[at + 1], { codes: true }) : []
  },
}
