import { wordsIn } from '../../public/linkname.js'

// Links look like /boat-rockerz-450-bluetooth-headset/p/itmfema4m9dvzgkz
// No picture or price: they aren't in the link, and we found no way for a web page to ask Flipkart for them. See “Shops” in DESIGN.md.
export default {
  name: 'Flipkart',
  owns: host => /(^|\.)flipkart\.com$/.test(host),
  title(parts) {
    const name = parts[parts.findIndex(p => p === 'p' || p === 'product-reviews') - 1] ?? ''
    return /^(product|item)$/i.test(name) ? [] : wordsIn(name, { codes: true })
  },
}
