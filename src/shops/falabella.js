import { wordsIn } from '../../public/linkname.js'

const pictureHost = 'https://media.falabella.com'

// Links look like /falabella-cl/product/138925699/Audifonos-Bluetooth-Sony-WH-CH520-Negro/138925700
// No price: it isn't in the link, and we found no way for a web page to ask Falabella for it. See “Shops” in DESIGN.md.
export default {
  name: 'Falabella',
  owns: host => /(^|\.)falabella\.(com|com\.pe|com\.co)$/.test(host),
  title: parts => wordsIn(parts[1] === 'product' ? parts[3] ?? '' : '', { codes: true }),
  // Pictures are filed under the last number, for the chosen colour. This isn't a documented feature, so it could stop working.
  picture(url) {
    const [, country, number] = url.pathname.match(/^\/falabella-(cl|pe|co)\/product\/[^/]+\/[^/]+\/(\d+)\/?$/) ?? []
    return number ? `${pictureHost}/falabella${country.toUpperCase()}/${number}_01/w=500,h=500,fit=pad` : ''
  },
  pictureHost,
}
