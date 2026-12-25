import { wordsIn } from '../../public/linkname.js'

// Links look like /nykaa-cosmetics-matte-to-last-lipstick/p/21317427
// No picture or price: they aren't in the link, and Nykaa turned our questions away, so we couldn't check.
export default {
  name: 'Nykaa',
  owns: host => /(^|\.)nykaa\.com$/.test(host),
  // The name comes before "/p/".
  title(parts) {
    const at = parts.indexOf('p')
    return at > 0 ? wordsIn(parts[at - 1]) : []
  },
}
