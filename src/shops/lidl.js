import { asPrice } from './price.js'
import { wordsIn } from '../../public/linkname.js'

const askHost = ['https://www.lidl.com', 'https://www.lidl.de'], pictureHost = askHost

// Links look like /p/silvercrest-silvercrest-space-heater/p11096227. Any web page may ask Lidl about the number at the end.
export default {
  name: 'Lidl',
  owns: host => /(^|\.)lidl\.(com|de)$/.test(host),
  // The brand is often there twice: "silvercrest-silvercrest-space-heater"
  title(parts) {
    const p = parts.indexOf('p')
    return p >= 0 && parts[p + 2] ? wordsIn(parts[p + 1].replace(/^(.+?)-\1(?=-)/i, '$1'), { codes: true }) : []
  },
  async ask(url) {
    const number = url.pathname.match(/\/p\/[^/]+\/p(\d+)\/?$/)?.[1]
    if (!number) return null
    const german = url.hostname.endsWith('.de'), host = askHost[german ? 1 : 0]
    const res = await fetch(`${host}/p/api/gridboxes/${german ? 'DE/de' : 'US/en'}?erpNumbers=${number}`, { credentials: 'omit', referrerPolicy: 'no-referrer', signal: AbortSignal.timeout(6000) })
    if (!res.ok) return null
    const [product] = await res.json()
    if (!product) return null
    const { title, image, price } = product, picture = String(image ?? '')
    return { name: String(title ?? '').trim(), picture: picture.startsWith(`${host}/`) ? picture : '', price: price?.variantsHaveDifferentPrices ? '' : asPrice(price?.price, price?.currencyCode) }
  },
  askHost,
  pictureHost,
  anonymous: true,
}
