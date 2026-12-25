import { askPage } from './page.js'

const pictureHost = 'https://images.albertsons-media.com'

// Links look like /shop/pd/lucerne-cheddar-jack-cheese-shred-8-oz/960491279
export default {
  name: 'Safeway',
  owns: host => /(^|\.)safeway\.com$/.test(host),
  // Pictures are filed under the number at the end.
  picture(url) {
    const number = url.pathname.match(/\/pd\/[^/]+\/(\d{9})\/?$/)?.[1]
    return number ? `${pictureHost}/is/image/ABS/${number}` : ''
  },
  ask: askPage(url => /\/pd\/[^/]+\/\d{9}\/?$/.test(url.pathname), pictureHost),
  askHost: 'https://www.safeway.com',
  pictureHost,
  anonymous: true,
}
