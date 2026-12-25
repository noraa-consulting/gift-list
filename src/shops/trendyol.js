import { wordsIn } from '../../public/linkname.js'

// Links look like /philips/airfryer-hd9252-90-essential-fritoz-p-67148430: the brand, the name, then the product's number
// No picture or price: they aren't in the link, and we found no way for a web page to ask Trendyol for them. See “Shops” in DESIGN.md.
export default {
  name: 'Trendyol',
  owns: host => /(^|\.)trendyol\.com$/.test(host),
  title(parts) {
    const at = parts.findIndex(p => /-p-\d+$/.test(p)), name = parts[at]?.replace(/-p-\d+$/, ''), brand = parts[at - 1]
    if (!name) return []
    return wordsIn(brand && !name.startsWith(brand) ? `${brand}-${name}` : name, { codes: true })
  },
}
