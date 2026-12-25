const pictureHost = 'https://cdn.media.amplience.net'

// Links look like /en-gb/p/printed-short-sleeve-pyjama-set-white-991143852002
// No price: it isn’t in the link, and Primark doesn’t let other sites read its pages.
export default {
  name: 'Primark',
  owns: host => /(^|\.)primark\.com$/.test(host),
  // Pictures are filed under the 12-digit number at the end.
  picture(url) {
    const number = url.pathname.match(/\/p\/[^/]+-(\d{12})\/?$/)?.[1]
    return number ? `${pictureHost}/i/primark/${number}_01?w=600&fmt=jpg` : ''
  },
  pictureHost,
  anonymous: true,
}
