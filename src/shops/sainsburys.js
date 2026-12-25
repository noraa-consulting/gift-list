import { wordsIn } from '../../public/linkname.js'

// Links look like /gol-ui/product/galaxy-drinking-chocolate-450g, sometimes with a section before the name
// No picture or price: they aren’t in the link, and Sainsbury’s doesn’t let other sites read its pages.
export default {
  name: 'Sainsbury’s',
  owns: host => /(^|\.)sainsburys\.co\.uk$/.test(host),
  title(parts) {
    return parts.includes('product') ? wordsIn(parts.at(-1)) : []
  },
}
