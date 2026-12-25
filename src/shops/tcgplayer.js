const pictureHost = 'https://product-images.tcgplayer.com'

// Links look like /product/42346/pokemon-base-set-alakazam
// No price: it isn't in the link, and TCGplayer doesn't let other sites ask for it.
export default {
  name: 'TCGplayer',
  owns: host => /(^|\.)tcgplayer\.com$/.test(host),
  // Pictures are filed under the product number.
  picture(url) {
    const number = url.pathname.match(/^\/product\/(\d+)(?=\/|$)/)?.[1]
    return number ? `${pictureHost}/fit-in/437x437/${number}.jpg` : ''
  },
  pictureHost,
}
