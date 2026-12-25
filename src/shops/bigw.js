import { wordsIn } from '../../public/linkname.js'

// Links look like /product/lego-star-wars-r2-d2-set-75379/p/437546
// No picture or price: they aren’t in the link, and BIG W doesn’t let other sites read its pages.
export default {
  name: 'BIG W',
  owns: host => /(^|\.)bigw\.com\.au$/.test(host),
  title(parts) {
    return parts[0] === 'product' && parts[1] ? wordsIn(parts[1], { codes: true }) : []
  },
}
