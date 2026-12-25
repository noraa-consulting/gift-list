import { askPage } from './page.js'

const pictureHost = 'https://www.dior.com'

// Links look like /en_us/beauty/products/sauvage-eau-de-parfum-Y0785220.html
// No price: it depends on the size, and the link doesn’t say which.
export default {
  name: 'Dior',
  owns: host => /(^|\.)dior\.com$/.test(host),
  ask: askPage(url => /\/products\/[^/]+\.html$/.test(url.pathname), pictureHost),
  askHost: 'https://www.dior.com',
  pictureHost,
}
