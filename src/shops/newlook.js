import { wordsIn } from '../../public/linkname.js'

// Links look like /uk/womens/clothing/dresses/black-long-sleeve-smock-mini-dress/p/931825301
// No picture or price: they aren't in the link, and New Look turned our questions away, so we couldn't check.
export default {
  name: 'New Look',
  owns: host => /(^|\.)newlook\.com$/.test(host),
  // The name comes before "/p/".
  title(parts) {
    const at = parts.indexOf('p')
    return at > 0 ? wordsIn(parts[at - 1]) : []
  },
}
