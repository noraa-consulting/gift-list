import { wordsIn } from '../../public/linkname.js'

// Links look like /c/product/1862626-REG/nikon_zf_mirrorless_camera_with.html
// No picture or price: B&H turned our questions away, so we couldn’t check.
export default {
  name: 'B&H',
  owns: host => /(^|\.)bhphotovideo\.com$/.test(host),
  title(parts) {
    const p = parts.indexOf('product')
    return p >= 0 ? wordsIn(parts[p + 2] ?? '') : []
  },
}
