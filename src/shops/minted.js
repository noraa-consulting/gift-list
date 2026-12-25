import { wordsIn } from '../../public/linkname.js'

// Links look like /product/custom-commissioned-art/MIN-XX6-DDA/your-drawing-landscape-custom-print
// No picture or price: the picture's address ends differently from one product to the next, and Minted turned one of our questions away, so we looked no further.
export default {
  name: 'Minted',
  owns: host => /(^|\.)minted\.com$/.test(host),
  title(parts) {
    const at = parts.indexOf('product')
    return at >= 0 ? wordsIn(parts[at + 3] ?? parts[at + 1] ?? '') : []
  },
}
