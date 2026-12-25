import { wordsIn } from '../../public/linkname.js'

// Links look like /products/signature-bag-charm/1635.html, or /products/outlet/station-tote-bag/CCD71.html
// No picture or price: they aren't in the link, and Coach turned our questions about its products away, so we couldn't check for a way to ask.
export default {
  name: 'Coach',
  owns: host => /(^|\.)coach\.com$/.test(host),
  title(parts) {
    return parts[0] === 'products' && parts.length > 2 ? wordsIn(parts.at(-2)) : []
  },
}
