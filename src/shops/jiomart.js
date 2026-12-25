import { wordsIn } from '../../public/linkname.js'

// Links look like /product/aachi-premium-kashmiri-chilli-powder-100-g-mffn67-7534086
// No picture or price: they aren't in the link, and we found no way for a web page to ask JioMart for them.
export default {
  name: 'JioMart',
  owns: host => /(^|\.)jiomart\.com$/.test(host),
  title(parts) {
    const at = parts.indexOf('product')
    return at >= 0 && parts[at + 1] ? wordsIn(parts[at + 1].replace(/-[a-z0-9]{6}-\d+$/, ''), { codes: true }) : []
  },
}
