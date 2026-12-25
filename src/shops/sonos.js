import { wordsIn } from '../../public/linkname.js'

// Links look like /en-us/shop/era-100-sl
// No picture or price: their pictures have random names that aren't in the link, and Sonos doesn't let other sites read its pages.
export default {
  name: 'Sonos',
  owns: host => /(^|\.)sonos\.com$/.test(host),
  title(parts) { // names can be as short as "beam"
    const at = parts.indexOf('shop')
    return at >= 0 ? wordsIn(parts[at + 1] ?? '', { codes: true }) : []
  },
}
