import { wordsIn } from '../../public/linkname.js'

// Links look like /en_US/cosrx-aloe-soothing-sun-cream.html
// No picture or price: they aren’t in the link, and Stylevana doesn’t let other sites read its pages.
export default {
  name: 'Stylevana',
  owns: host => /(^|\.)stylevana\.com$/.test(host),
  // Brands such as SKIN1004 are part of the name. A size often has Stylevana's own number stuck to it, as in "50ml27135".
  title(parts) {
    const last = parts.at(-1)
    return last?.endsWith('.html') ? wordsIn(last.replace(/(\d(?:ml|g))\d+(?=\.html$)/, '$1'), { codes: true }) : []
  },
}
