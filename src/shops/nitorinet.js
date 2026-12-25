const pictureHost = 'https://www.nitori-net.jp'

// Links look like /ec/product/8982503/, sometimes with an s after the number
// No name: the link has only a number, so there are no words to read.
// No price: it isn't in the link, and we found no way for a web page to ask Nitori for it.
export default {
  name: 'Nitori',
  owns: host => /(^|\.)nitori-net\.jp$/.test(host),
  // Pictures are filed under the product number.
  picture(url) {
    const number = url.pathname.match(/\/ec\/product\/(\d+)s?\/?$/)?.[1]
    return number ? `${pictureHost}/ecstatic/image/product/${number}/${number}01.jpg` : ''
  },
  pictureHost,
}
