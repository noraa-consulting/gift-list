import { wordsIn } from '../../public/linkname.js'

// Links look like /skin/body-care/body-creams/cerave-moisturising-cream-pot-454g/p/769993
// No picture or price: they aren't in the link, and Superdrug turned our questions away, so we couldn't check.
export default {
  name: 'Superdrug',
  owns: host => /(^|\.)superdrug\.com$/.test(host),
  title(parts) {
    const p = parts.lastIndexOf('p')
    return p > 0 ? wordsIn(parts[p - 1]) : []
  },
}
