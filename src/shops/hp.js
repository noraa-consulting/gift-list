import { wordsIn } from '../../public/linkname.js'

// Links look like /us-en/shop/pdp/hp-laserjet-m209dw-printer, or /us-en/shop/mdp/hp-omnibook-3/ and then a long code
// No picture or price: their pictures have random names that aren't in the link, and HP cut off our questions, so we couldn't check for prices.
export default {
  name: 'HP',
  owns: host => /(^|\.)hp\.com$/.test(host),
  title(parts) {
    const family = parts.indexOf('mdp') // a page for a family of models ends in a code, so its name is the part before
    return wordsIn((family >= 0 ? parts[family + 1] : parts.at(-1)) ?? '')
  },
}
