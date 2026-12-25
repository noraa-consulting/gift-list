const pictureHost = 'https://cdn-shop.adafruit.com'

// Links look like /product/6558
// No name or price: they aren’t in the link, and Adafruit doesn’t let other sites read its pages.
export default {
  name: 'Adafruit',
  owns: host => /(^|\.)adafruit\.com$/.test(host),
  // Pictures are filed under the product number.
  picture(url) {
    const number = url.pathname.match(/^\/product\/(\d+)\/?$/)?.[1]
    return number ? `${pictureHost}/480x360/${number}-00.jpg` : ''
  },
  pictureHost,
  anonymous: true,
}
