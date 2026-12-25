import { wordsIn } from '../../public/linkname.js'

// Links look like /p/rtladj766001/shoes-converse-kedy/: a code, a category, then the brand and the kind of thing in Russian.
// No picture or price: they aren't in the link, and we found no way for a web page to ask Lamoda for them. See “Shops” in DESIGN.md.
export default {
  name: 'Lamoda',
  owns: host => /(^|\.)lamoda\.(ru|by|kz)$/.test(host),
  title: parts => wordsIn(parts[parts.indexOf('p') + 2] ?? '').slice(1),
}
