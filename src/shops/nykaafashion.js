import { wordsIn } from '../../public/linkname.js'

// Links look like /kenneth-cole-womens-brown-handbag/p/4423610
// No picture or price: they aren’t in the link, and Nykaa Fashion doesn’t let other sites read its pages.
export default {
  name: 'Nykaa Fashion',
  owns: host => /(^|\.)nykaafashion\.com$/.test(host),
  title(parts) {
    const i = parts.indexOf('p')
    return i > 0 ? wordsIn(parts[i - 1]) : []
  },
}
