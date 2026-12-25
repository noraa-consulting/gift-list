// Microsoft's store and Xbox's sell from one list, which lets any web page look up a product by the 12-character code in its link.
// The list maker's own browser asks, when a gift is added or changed. Our server isn't involved.
import { asPrice } from './price.js'

const small = 'https://store-images.s-microsoft.com' // can make its pictures smaller
export const askHost = 'https://displaycatalog.mp.microsoft.com', pictureHost = [small, 'https://cdn-dynmedia-1.microsoft.com', 'https://cms-assets.xboxservices.com']
export async function ask(url) {
  const code = url.pathname.split('/').find(p => /^(?=.*\d)[a-z\d]{12}$/i.test(p)), [, language, country] = url.pathname.match(/^\/([a-z]{2})-([a-z]{2})(?=\/)/i) ?? [, 'en', 'us']
  if (!code) return null
  const res = await fetch(`${askHost}/v7.0/products/${code.toUpperCase()}?market=${country.toUpperCase()}&languages=${language.toLowerCase()}-${country.toLowerCase()}`, { credentials: 'omit', referrerPolicy: 'no-referrer', signal: AbortSignal.timeout(6000) })
  if (!res.ok) return null
  const { Product: p } = await res.json(), about = p.LocalizedProperties?.[0] ?? {}, pictures = (about.Images ?? []).map(i => ({ ...i, Uri: String(i.Uri).replace(/^\/\//, 'https://') })).filter(i => pictureHost.some(h => i.Uri.startsWith(`${h}/`)))
  const picture = ['BoxArt', 'Poster', 'Tile', 'Logo'].map(kind => pictures.find(i => i.ImagePurpose === kind && i.Width >= 200)).find(Boolean)
  // Only what's really for sale counts. Several prices, such as one for members, means we can't tell which is meant.
  const prices = new Set((p.DisplaySkuAvailabilities ?? []).flatMap(s => s.Availabilities ?? []).filter(a => a.Actions?.includes('Purchase')).map(a => asPrice(a.OrderManagementData?.Price?.ListPrice, a.OrderManagementData?.Price?.CurrencyCode)).filter(Boolean))
  return { name: String(about.ProductTitle ?? '').trim(), picture: picture ? picture.Uri + (picture.Uri.startsWith(`${small}/`) ? '?w=500' : '') : '', price: prices.size === 1 ? [...prices][0] : '' }
}
