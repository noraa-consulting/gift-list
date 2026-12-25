import { wordsIn } from '../../public/linkname.js'

// Links look like /en-gb/p/old-skool-shoes-VN000D3HNVY
// No picture or price: they aren't in the link, and Vans doesn’t let other sites read its pages.
export default {
  name: 'Vans',
  owns: host => /(^|\.)vans\.com$/.test(host),
  title: parts => parts.includes('p') ? wordsIn(parts.at(-1)) : [],
}
