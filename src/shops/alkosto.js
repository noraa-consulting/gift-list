import { wordsIn } from '../../public/linkname.js'

const pictureHost = 'https://cdn.dam.alkosto.com'

// Links look like /tv-samsung-85-pulgadas-2159-cm-85u8500h-4k-uhd-led-crystal/p/8806097954774
// No price: it isn't in the link, and Alkosto doesn't let other sites read its pages.
export default {
  name: 'Alkosto',
  owns: host => /(^|\.)alkosto\.com$/.test(host),
  title(parts) {
    const p = parts.lastIndexOf('p') // the name comes just before it
    return p > 0 ? wordsIn(parts[p - 1], { codes: true }) : []
  },
  // Pictures are filed under the number at the end.
  picture(url) {
    const number = url.pathname.match(/\/p\/(\d+)\/?$/)?.[1]
    return number ? `${pictureHost}/products/${number}/${number}-001.webp?w=500` : ''
  },
  pictureHost,
  anonymous: true,
}
