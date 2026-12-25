import { wordsIn } from '../../public/linkname.js'

// Links look like /en/men/product/maison-margiela/black-heel-less-western-flame-boot/19347901
// No picture or price: pictures are filed under a code that isn't in the link, and SSENSE doesn’t let other sites read its pages.
export default {
  name: 'SSENSE',
  owns: host => /(^|\.)ssense\.com$/.test(host),
  title(parts) {
    const at = parts.indexOf('product')
    return at >= 0 ? parts.slice(at + 1, at + 3).flatMap(p => wordsIn(p)) : [] // the maker, then the thing
  },
}
