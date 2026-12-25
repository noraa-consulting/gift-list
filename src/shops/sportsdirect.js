const pictureHost = 'https://cdn.media.amplience.net'

// Links look like /hugo-mens-aldons-blazer-628972#colcode=62897218
// No price: it isn't in the link, and Sports Direct doesn't let other sites read its pages.
export default {
  name: 'Sports Direct',
  owns: host => /(^|\.)sportsdirect\.com$/.test(host),
  // Pictures are filed under “colcode”: the product's number and two more digits for the colour.
  picture(url) {
    const number = url.pathname.match(/-(\d{6})\/?$/)?.[1], colour = url.hash.match(/colcode=(\d{8})(?!\d)/)?.[1]
    return number && colour?.startsWith(number) ? `${pictureHost}/i/frasersdev/${colour}_o?fmt=auto&w=600&h=600` : ''
  },
  pictureTip: 'To get a picture, pick a colour on Sports Direct, then copy the link again.',
  pictureHost,
  anonymous: true,
}
