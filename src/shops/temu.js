import { wordsIn } from '../../public/linkname.js'

// Links look like /uk/watermelon-cutter-slicer-g-601099515878027.html, where the end is the product's number
// No picture or price: they aren't in the link, and we found no way for a web page to ask Temu for them. See “Shops” in DESIGN.md.
export default {
  name: 'Temu',
  owns: host => /(^|\.)temu\.com$/.test(host),
  title: parts => wordsIn(parts.at(-1)?.match(/^(.+)-g-\d+\.html$/)?.[1] ?? ''),
}
