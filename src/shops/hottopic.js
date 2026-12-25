const pictureHost = 'https://cdn.media.amplience.net'

// Links look like /product/domo-face-girls-off-shoulder-t-shirt/36992312.html
// No price: it isn't in the link, and we found no way for a web page to ask Hot Topic for it.
export default {
  name: 'Hot Topic',
  owns: host => /(^|\.)hottopic\.com$/.test(host),
  // Pictures are filed under the product number.
  picture(url) {
    const number = url.pathname.match(/\/product\/[^/]+\/(\d+)\.html$/)?.[1]
    return number ? `${pictureHost}/s/hottopic/${number}_hi?h=630` : ''
  },
  pictureHost,
  anonymous: true,
}
