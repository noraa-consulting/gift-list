import { wordsIn } from '../../public/linkname.js'

// Links look like /products/signature-bag-charm/1635.html, or /products/outlet/station-tote-bag/CCD71.html
// No picture or price: they aren't in the link, and Coach answers other sites with a check for robots or an error.
export default {
  name: 'Coach',
  owns: host => /(^|\.)coach\.com$/.test(host),
  title(parts) {
    return parts[0] === 'products' && parts.length > 2 ? wordsIn(parts.at(-2)) : []
  },
}
