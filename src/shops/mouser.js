import { wordsIn } from '../../public/linkname.js'

// Links look like /ProductDetail/Arduino/A000056: the maker, then the part number
// No picture or price: they aren't in the link, and Mouser turned our questions away, so we couldn't check for them.
export default {
  name: 'Mouser',
  owns: host => /(^|\.)mouser\.com$/.test(host),
  title(parts) {
    const at = parts.indexOf('ProductDetail')
    return at >= 0 && parts[at + 2] ? [...wordsIn(parts[at + 1]), parts[at + 2]] : []
  },
}
