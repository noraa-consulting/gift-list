import { wordsIn } from '../../public/linkname.js'

const pictureHost = 'https://multimedia.bbycastatic.ca'

// Links look like /en-ca/product/lego-star-wars-millennium-falcon-1351-pieces-75257/13699023, or /fr-ca/produit/… in French
// No price: it isn't in the link, and we found no way for a web page to ask Best Buy Canada for it. See “Shops” in DESIGN.md.
export default {
  name: 'Best Buy Canada',
  owns: host => /(^|\.)bestbuy\.ca$/.test(host),
  title(parts) {
    const at = parts.findIndex(p => /^(product|produit)$/.test(p))
    if (at < 0) return []
    return wordsIn(parts[at + 1] ?? '', { codes: true }) // numbers here are usually the model
  },
  // Pictures are filed under the product number, except for opened and refurbished ones, which don't have one there.
  // This isn't a documented feature, so it could stop working.
  picture(url) {
    const [, name, number] = url.pathname.match(/\/(?:product|produit)\/(?:([^/]+)\/)?(\d{8})\/?$/) ?? []
    if (!number || /refurbished|open-box|remis-a-neuf|boite-ouverte/.test(name)) return ''
    return `${pictureHost}/multimedia/products/500x500/${number.slice(0, 3)}/${number.slice(0, 5)}/${number}.jpg`
  },
  pictureTip: 'We can’t find pictures for opened or refurbished items, or for links without the product’s number, so we’ll show a drawing.',
  pictureHost,
}
