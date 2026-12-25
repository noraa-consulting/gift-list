import { wordsIn } from '../../public/linkname.js'

// Links look like /c/product/1862626-REG/nikon_zf_mirrorless_camera_with.html
// No picture or price: they aren’t in the link, and B&H doesn’t let other sites read its pages.
export default {
  name: 'B&H',
  owns: host => /(^|\.)bhphotovideo\.com$/.test(host),
  title(parts) {
    const p = parts.indexOf('product')
    return p >= 0 ? wordsIn(parts[p + 2] ?? '') : []
  },
}
