const pictureHost = 'https://cdn-ssl.s7.shopdisney.com'

// Links look like /dale-costume-zip-hoodie-for-baby-2400057390835M.html
// No price: it isn't in the link, and Disney Store doesn't let other sites read its pages.
export default {
  name: 'Disney Store',
  owns: host => /(^|\.)disneystore\.com$/.test(host),
  // Pictures are filed under the number in links ending in "M", mostly clothes. Other numbers don't match their pictures.
  picture(url) {
    const number = url.pathname.match(/-(\d{13})M\.html$/)?.[1]
    return number ? `${pictureHost}/is/image/DisneyShopping/${number}` : ''
  },
  pictureHost,
  anonymous: true,
}
