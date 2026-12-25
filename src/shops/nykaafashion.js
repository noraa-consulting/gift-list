import { wordsIn } from '../../public/linkname.js'

// Links look like /kenneth-cole-womens-brown-handbag/p/4423610
// No picture or price: Nykaa Fashion turned our questions away, so we couldn’t check.
export default {
  name: 'Nykaa Fashion',
  owns: host => /(^|\.)nykaafashion\.com$/.test(host),
  title(parts) {
    const i = parts.indexOf('p')
    return i > 0 ? wordsIn(parts[i - 1]) : []
  },
}
