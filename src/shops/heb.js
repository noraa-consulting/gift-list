import { wordsIn } from '../../public/linkname.js'

// Links look like /product-detail/h-e-b-white-corn-tortillas/324988
// No picture or price: they aren't in the link, and H-E-B turned our questions away, so we couldn't check.
export default {
  name: 'H-E-B',
  owns: host => /(^|\.)heb\.com$/.test(host),
  title(parts) {
    const detail = parts.indexOf('product-detail')
    const words = wordsIn((detail >= 0 && parts[detail + 1]) || '')
    return words.join(' ').replace(/^h e b\b/i, 'H-E-B').split(' ')
  },
}
