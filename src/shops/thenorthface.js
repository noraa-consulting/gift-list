import { wordsIn } from '../../public/linkname.js'

// Links look like /en-us/p/womens/womens-jackets-and-vests/womens-puffer-jackets-829825/womens-aconcagua-hooded-jacket-NF0A8H1B?color=QLI
// No picture or price: they aren’t in the link, and The North Face doesn’t let other sites read its pages.
export default {
  name: 'The North Face',
  owns: host => /(^|\.)thenorthface\.com$/.test(host),
  title(parts) {
    return parts.includes('p') ? wordsIn(parts.at(-1)) : []
  },
}
