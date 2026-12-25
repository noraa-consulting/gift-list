import { wordsIn } from '../../public/linkname.js'

// Links look like /us/en-us/gel-nimbus-28/p/ANA_1011C127-001.html: the name comes just before “p”.
// No picture or price: they aren't in the link, and ASICS turned our questions away, so we couldn't check for another way.
export default {
  name: 'ASICS',
  owns: host => /(^|\.)asics\.com$/.test(host),
  title: parts => wordsIn(parts[parts.indexOf('p') - 1] ?? ''),
}
