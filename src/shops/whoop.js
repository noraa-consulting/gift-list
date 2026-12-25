import { wordsIn } from '../../public/linkname.js'

// Links look like /us/en/products/5-0-sportflex-band/?sku=810114363584
// No picture or price: we found no picture named from anything in the link, and WHOOP doesn't let other sites read its pages.
export default {
  name: 'WHOOP',
  owns: host => /^((www|shop)\.)?whoop\.com$/.test(host),
  title(parts) {
    const at = parts.indexOf('products')
    return at >= 0 ? wordsIn((parts[at + 1] ?? '').replace(/(\d)-0(?=-|$)/g, '$1.0'), { codes: true }) : [] // "5-0" is 5.0
  },
}
