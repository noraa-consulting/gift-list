import { wordsIn } from '../../public/linkname.js'


// Links look like /womans-rayon-kurti-with-palazzo/p/jmhwn. The end is a code that can look like a word.
export default {
  name: 'Meesho',
  owns: host => /(^|\.)meesho\.com$/.test(host),
  title: parts => wordsIn(parts[parts.indexOf('p') - 1] ?? ''),
}
