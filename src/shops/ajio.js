import { wordsIn } from '../../public/linkname.js'

// Links look like /performax-men-lace-up-running-shoes/p/450157020_black
// No picture or price: they aren't in the link, and AJIO turned our question away, so we couldn't check for another way.
export default {
  name: 'AJIO',
  owns: host => /(^|\.)ajio\.com$/.test(host),
  title(parts) {
    const p = parts.indexOf('p')
    return p > 0 ? wordsIn(parts[p - 1], { codes: true }) : []
  },
}
