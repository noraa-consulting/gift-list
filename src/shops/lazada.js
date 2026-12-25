import { wordsIn } from '../../public/linkname.js'

// Links look like /products/bose-quietcomfort-headphones-i4174272857-s133.html. Many just say "pdp" where the name would be.
// No picture or price: they aren't in the link, and we found no way for a web page to ask Lazada for them. See “Shops” in DESIGN.md.
export default {
  name: 'Lazada',
  owns: host => /(^|\.)lazada\.(sg|com\.my|com\.ph|co\.th|co\.id|vn)$/.test(host),
  title(parts) {
    const name = (parts[parts.indexOf('products') + 1] ?? '').match(/^(.+)-i\d+(-s\d+)?\.html$/)?.[1] ?? ''
    return name === 'pdp' ? [] : wordsIn(name, { codes: true })
  },
}
