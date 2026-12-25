import { shopify } from './shopify.js'

const shop = shopify({ name: 'iFixit', host: 'ifixit.com', at: 'store.ifixit.com' })

// Links look like /products/moray-driver-kit. The shop part runs on Shopify, which answers at store.ifixit.com.
export default {
  ...shop,
  owns: h => /^((www|store)\.)?ifixit\.com$/.test(h),
  // Links for other countries, such as /en-eu/products/..., have other prices, so only plain ones are asked about.
  ask: async url => url.pathname.startsWith('/products/') ? shop.ask(url) : null,
}
