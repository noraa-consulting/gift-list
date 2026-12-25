import { shopify } from './shopify.js'
import { wordsIn } from '../../public/linkname.js'

const shop = shopify({ name: 'MUJI', host: 'muji.us', at: 'www.muji.us' })

// Links look like muji.us/products/ultrasonic-aroma-diffuser, or muji.com/jp/ja/store/cmdty/detail/4550583648817
// The US shop runs on Shopify, so it can be asked. muji.com cut our connection, so its links get only what's in them.
export default {
  ...shop,
  owns: h => /(^|\.)muji\.(us|com)$/.test(h),
  title(parts) {
    const at = Math.max(parts.indexOf('products'), parts.indexOf('detail')), name = at >= 0 ? parts[at + 1] : ''
    return name ? wordsIn(name) : []
  },
  ask: async url => /(^|\.)muji\.us$/.test(url.hostname) ? shop.ask(url) : null,
}
