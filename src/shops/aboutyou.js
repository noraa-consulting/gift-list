import { wordsIn } from '../../public/linkname.js'

// Links look like /p/only/winter-jacket-onlwanja-27999808: the maker, then the product.
// No picture or price: they aren’t in the link, and ABOUT YOU doesn’t let other sites read its pages.
export default {
  name: 'ABOUT YOU',
  owns: host => /(^|\.)aboutyou\.(com|de)$/.test(host),
  title: parts => { const p = parts.indexOf('p'); return p >= 0 && parts[p + 2] ? wordsIn(`${parts[p + 1]}-${parts[p + 2]}`) : [] },
}
