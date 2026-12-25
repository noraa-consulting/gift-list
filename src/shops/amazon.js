import { wordsIn } from '../../public/linkname.js'

const owns = host => /(^|\.)amazon\.[a-z]{2,3}(\.[a-z]{2})?$/.test(host)
const pictureHost = 'https://m.media-amazon.com'

// No price: it isn't in the link, and we found no way for a web page to ask Amazon for it. See “Shops” in DESIGN.md.
export default {
  name: 'Amazon',
  owns,
  // Sponsored links carry the real one inside them.
  open(url) {
    const inner = url.searchParams.get('url')
    const real = inner ? new URL(inner, url) : url
    return owns(real.hostname) ? real : url
  },
  // The name only ever comes just before "dp" or "gp".
  title: parts => wordsIn(parts[parts.findIndex(p => /^(dp|gp)$/i.test(p)) - 1] ?? ''),
  // Amazon files pictures under the product code. This isn't a documented feature, so it could stop working.
  picture(url) {
    const code = url.pathname.match(/\/(?:dp|gp\/product|gp\/aw\/d|asin)\/([a-z0-9]{10})(?=\/|$)/i)?.[1]
    return code ? `${pictureHost}/images/P/${code.toUpperCase()}.01._SCLZZZZZZZ_.jpg` : ''
  },
  pictureHost,
  anonymous: true,
}
