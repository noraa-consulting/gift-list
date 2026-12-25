import { wordsIn } from '../../public/linkname.js'

// Links look like /products/river-stone-coffee-table-prvw-vr~207545403
// No picture or price: they aren't in the link, and we found no way for a web page to ask Houzz for them. See “Shops” in DESIGN.md.
export default {
  name: 'Houzz',
  owns: host => /(^|\.)houzz\.com$/.test(host),
  title: parts => wordsIn(parts.find(p => /-prvw-vr~\d+$/.test(p))?.replace(/-prvw-vr~\d+$/, '') ?? '', { codes: true }),
}
