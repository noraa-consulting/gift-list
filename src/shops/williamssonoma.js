import { wordsIn } from '../../public/linkname.js'

// Links look like /products/le-creuset-signature-round-dutch-oven_0/, or only /products/5371595/
// No picture or price: Williams Sonoma turned our questions away, so we couldn’t check.
export default {
  name: 'Williams Sonoma',
  owns: host => /(^|\.)williams-sonoma\.com$/.test(host),
  title(parts) {
    const at = parts.indexOf('products')
    return at >= 0 ? wordsIn(parts[at + 1]?.replace(/_\d+$/, '') ?? '') : [] // "_0" tells twins apart
  },
}
