import { wordsIn } from '../../public/linkname.js'

// Links look like /en/products/detail/raspberry-pi/SC1112/21658257: the maker, then the part number
// No picture or price: they aren't in the link, and DigiKey turned our questions away, so we couldn't check.
export default {
  name: 'DigiKey',
  owns: host => /(^|\.)digikey\.com$/.test(host),
  title(parts) {
    const at = parts.indexOf('detail')
    return at >= 0 && parts[at + 2] ? [...wordsIn(parts[at + 1]), parts[at + 2]] : []
  },
}
