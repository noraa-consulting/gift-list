import { wordsIn } from '../../public/linkname.js'

// Links look like /products/dahlia-floral-duvet-cover/
// No picture or price: they aren't in the link, and Pottery Barn turned our questions away, so we couldn't check for another way.
export default {
  name: 'Pottery Barn',
  owns: host => /(^|\.)potterybarn\.com$/.test(host),
  // "-mp" at the end is the shop's own mark, not part of the name.
  title(parts) {
    const i = parts.indexOf('products')
    return i >= 0 ? wordsIn((parts[i + 1] ?? '').replace(/-mp$/, '')) : []
  },
}
