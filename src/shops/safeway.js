const pictureHost = 'https://images.albertsons-media.com'

// Links look like /shop/pd/lucerne-cheddar-jack-cheese-shred-8-oz/960491279
// No price: it isn't in the link, and we found no way for a web page to ask Safeway for it.
export default {
  name: 'Safeway',
  owns: host => /(^|\.)safeway\.com$/.test(host),
  // Pictures are filed under the number at the end.
  picture(url) {
    const number = url.pathname.match(/\/pd\/[^/]+\/(\d{9})\/?$/)?.[1]
    return number ? `${pictureHost}/is/image/ABS/${number}` : ''
  },
  pictureHost,
  anonymous: true,
}
