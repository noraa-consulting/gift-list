import { wordsIn } from '../../public/linkname.js'

const pictureHost = 'https://www.tradeinn.com'

// Links look like /bikeinn/es/dt-swiss-cuerpo-de-buje-libre-sram-xd-ratchet-kit/138751207/p
// No price: it isn’t in the link, and Tradeinn doesn’t let other sites read its pages.
export default {
  name: 'Tradeinn',
  owns: host => /(^|\.)tradeinn\.com$/.test(host),
  title(parts) {
    return parts.at(-1) === 'p' && parts.length > 2 ? wordsIn(parts.at(-3), { codes: true }) : []
  },
  // Pictures are filed under the product number, in a folder named by that number without its last four digits.
  picture(url) {
    const [, name, number] = url.pathname.match(/\/([^/]+)\/(\d{5,})\/p\/?$/) ?? []
    return number ? `${pictureHost}/f/${number.slice(0, -4)}/${number}/${name}.webp` : ''
  },
  pictureHost,
}
