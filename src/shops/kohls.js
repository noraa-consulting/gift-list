import { wordsIn } from '../../public/linkname.js'

// Links look like /product/prd-3292246/keurig-k-select-single-serve-k-cup-pod-coffee-maker.jsp
// No picture or price: the number in the link only found a picture for one of four products, and Kohl's turned our questions away, so we couldn't check for prices.
export default {
  name: 'Kohl’s',
  owns: host => /(^|\.)kohls\.com$/.test(host),
  title(parts) { // "product.jsp" stands in for a missing name
    const at = parts.indexOf('product'), name = parts[at + 2] ?? ''
    return at >= 0 && name !== 'product.jsp' ? wordsIn(name, { codes: true }) : []
  },
}
