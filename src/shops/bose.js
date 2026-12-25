import { wordsIn } from '../../public/linkname.js'
import { asPrice } from './price.js'

const askHost = 'https://www.bose.com'

// Links look like /p/speakers/bose-soundlink-flex-portable-speaker-2nd-gen/SLFLXII-SPEAKERWIRELESS.html, with the colour after the ?
// No picture: it isn't in the link, and Bose's answer about a product doesn't say which of its pictures is the main one.
export default {
  name: 'Bose',
  owns: host => /(^|\.)bose\.com$/.test(host),
  title(parts) {
    const at = parts.indexOf('p')
    return at >= 0 && parts[at + 2] ? wordsIn(parts[at + 2]) : []
  },
  async ask(url) {
    const code = url.pathname.match(/\/p\/[^/]+\/[^/]+\/([\w-]+)\.html$/)?.[1]
    if (!code) return null
    const key = `dwvar_${code}_color`, colour = url.searchParams.get(key)
    const res = await fetch(`${askHost}/on/demandware.store/Sites-Bose_US-Site/en_US/Product-Variation?pid=${code}${colour ? `&${key}=${encodeURIComponent(colour)}` : ''}&quantity=1`, { credentials: 'omit', referrerPolicy: 'no-referrer', signal: AbortSignal.timeout(6000) })
    if (!res.ok) return null
    const { product } = await res.json(), price = product?.price?.sales
    return { name: String(product?.productName ?? '').trim(), picture: '', price: asPrice(price?.decimalPrice, price?.currency) }
  },
  askHost,
}
