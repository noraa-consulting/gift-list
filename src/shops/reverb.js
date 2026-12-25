import { asPrice } from './price.js'

const askHost = 'https://api.reverb.com', pictureHost = 'https://rvb-img.reverb.com'

// Links look like /item/95766244-fender-stratocaster. Reverb lets any web page ask about one, as long as it says which version of the answer it wants.
export default {
  name: 'Reverb',
  owns: host => /(^|\.)reverb\.com$/.test(host),
  async ask(url) {
    const number = url.pathname.match(/\/item\/(\d+)(?=-|\/|$)/)?.[1]
    if (!number) return null // a page for every seller of something, with no one price
    const res = await fetch(`${askHost}/api/listings/${number}`, { credentials: 'omit', referrerPolicy: 'no-referrer', signal: AbortSignal.timeout(6000), headers: { 'Accept-Version': '3.0' } })
    if (!res.ok) return null
    const { title, price, photos } = await res.json(), picture = photos?.[0]?._links?.large_crop?.href ?? ''
    return { name: String(title ?? '').trim(), picture: picture.startsWith(`${pictureHost}/`) ? picture : '', price: asPrice(price?.amount, price?.currency) }
  },
  askHost,
  pictureHost,
}
