import { wordsIn } from '../../public/linkname.js'

// Links look like /product/oneplus-buds-4, or /oneplus-13r
// No picture or price: they aren't in the link, and OnePlus doesn't let other sites read its product pages.
export default {
  name: 'OnePlus',
  owns: host => /(^|\.)oneplus\.(com|in)$/.test(host),
  // The general rules miss short names such as oneplus-13r.
  title: parts => wordsIn(parts.at(-1) ?? ''),
}
