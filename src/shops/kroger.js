const pictureHost = 'https://www.kroger.com'

// Links look like /p/kroger-original-medium-roast-ground-coffee/0001111015000
// No price: it isn't in the link, and we found no way for a web page to ask Kroger for it. See “Shops” in DESIGN.md.
export default {
  name: 'Kroger',
  owns: host => /(^|\.)kroger\.com$/.test(host),
  // Pictures are filed under the 13-digit number at the end.
  picture(url) {
    const number = url.pathname.match(/\/p\/[^/]+\/(\d{13})\/?$/)?.[1]
    return number ? `${pictureHost}/product/images/large/front/${number}` : ''
  },
  pictureHost,
}
