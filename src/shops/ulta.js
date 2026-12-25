const pictureHost = 'https://media.ulta.com'

// Links look like /p/peptide-pro-firming-moisturizer-pimprod2034057?sku=2597530
// No price: it isn't in the link, and Ulta doesn't let other sites read its pages.
export default {
  name: 'Ulta Beauty',
  owns: host => /(^|\.)ulta\.com$/.test(host),
  // Pictures are filed under the sku number. A link without one doesn't say which picture it is.
  picture(url) {
    const sku = url.searchParams.get('sku')
    return url.pathname.startsWith('/p/') && /^\d+$/.test(sku ?? '') ? `${pictureHost}/i/ulta/${sku}?w=500&h=500` : ''
  },
  pictureHost,
  anonymous: true,
}
