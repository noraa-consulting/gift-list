import { wordsIn } from '../../public/linkname.js'

// Links look like /womans-rayon-kurti-with-palazzo/p/jmhwn. The end is a code that can look like a word.
// No picture or price: they aren't in the link, and we found no way for a web page to ask Meesho for them. See “Shops” in DESIGN.md.
export default {
  name: 'Meesho',
  owns: host => /(^|\.)meesho\.com$/.test(host),
  title: parts => wordsIn(parts[parts.indexOf('p') - 1] ?? ''),
}
