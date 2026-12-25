import { wordsIn } from '../../public/linkname.js'

// Links look like /product/sony-wh-1000xm4-silver-185538392/, where the end is the product's number. Russian names are in Latin letters.
// No picture or price: they aren't in the link, and we found no way for a web page to ask Ozon for them. See “Shops” in DESIGN.md.
export default {
  name: 'Ozon',
  owns: host => /(^|\.)ozon\.(ru|by|kz|com)$/.test(host),
  title: parts => wordsIn(parts[parts.indexOf('product') + 1]?.match(/^(.+)-\d+$/)?.[1] ?? '', { codes: true }),
}
