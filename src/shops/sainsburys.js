import { wordsIn } from '../../public/linkname.js'

// Links look like /gol-ui/product/galaxy-drinking-chocolate-450g, sometimes with a section before the name
// No picture or price: Sainsbury’s turned our questions away, so we couldn’t check.
export default {
  name: 'Sainsbury’s',
  owns: host => /(^|\.)sainsburys\.co\.uk$/.test(host),
  title(parts) {
    return parts.includes('product') ? wordsIn(parts.at(-1)) : []
  },
}
