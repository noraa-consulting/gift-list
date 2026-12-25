import { wordsIn } from '../../public/linkname.js'

// Links look like /p/ecouteurs-sans-fil-airpods-pro-3-apple-0195950543742, or end in /the-name/8435484002738/p
// No picture or price: the picture's address has a code that isn't in the link, and Carrefour doesn’t let other sites read its pages.
export default {
  name: 'Carrefour',
  owns: host => /(^|\.)carrefour\.(fr|es|com\.br)$/.test(host),
  title: parts => wordsIn(parts.findLast(p => p !== 'p' && !/^(R-)?\d+$/.test(p)) ?? ''),
}
