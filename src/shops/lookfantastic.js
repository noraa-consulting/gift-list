import { wordsIn } from '../../public/linkname.js'

// Links look like /p/beauty-box/the-anua-edit-worth-over-105/18111819/
// No picture or price: the picture's address has a number that isn't in the link, and we found no way for a web page to ask Lookfantastic for them.
export default {
  name: 'Lookfantastic',
  owns: host => /(^|\.)lookfantastic\.com$/.test(host),
  title: parts => wordsIn(parts.findLast(p => p !== 'p' && !/^\d+$/.test(p)) ?? ''),
}
