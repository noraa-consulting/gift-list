const pictureHost = 'https://cdn.homedepot.com.mx'

// Links look like /p/BEHR-ULTRA-1-qt-T18-13-Casual-Day-Paint/310920511, or in Mexico /p/llana-filadelfia-acero-10-x-5-926m-814947
// Only Mexico's pictures can be worked out. The .com ones have names that aren't in the link, and .com and .ca turned our questions away.
// No price: it isn't in the link, and we found no address that any web page may ask for just the price.
export default {
  name: 'Home Depot',
  owns: host => /(^|\.)homedepot\.(com|ca|com\.mx)$/.test(host),
  picture(url) {
    const number = /\.mx$/.test(url.hostname) && url.pathname.match(/\/p\/[^/]+-(\d{6})\/?$/)?.[1]
    return number ? `${pictureHost}/productos/${number}/${number}-d.jpg` : ''
  },
  pictureHost,
}
