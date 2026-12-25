import { wordsIn } from '../../public/linkname.js'

// Links look like /us/en/p/laptops/thinkpad/…/lenovo-thinkpad-…-14-inch-intel/len101t0000. Many accessories have only a category and a number.
// No picture or price: they aren't in the link, and Lenovo doesn't let other sites read its pages.
export default {
  name: 'Lenovo',
  owns: host => /(^|\.)lenovo\.com$/.test(host),
  // The product's words come just before its number. In their place there may be only a category, which isn't a name.
  title(parts) {
    const words = parts.includes('p') ? parts.at(-2) ?? '' : ''
    return /^(lenovo-|(think|idea|legion|yoga|loq)[a-z]*-.*\d)/i.test(words) ? wordsIn(words) : []
  },
}
