import { askPage } from './page.js'

const pictureHost = ['https://cdn-image02.casetify.com', 'https://cdn-stamplib.casetify.com']

// Links look like /product/zebra-brown-case/iphone-17-pro-max, which the general rules read well.
// No price: CASETiFY’s pages don’t give it in a form we can read.
export default {
  name: 'CASETiFY',
  owns: host => /(^|\.)casetify\.com$/.test(host),
  ask: askPage(url => /^\/product\/[^/]+/.test(url.pathname), pictureHost),
  askHost: 'https://www.casetify.com',
  pictureHost,
}
