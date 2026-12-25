import { wordsIn } from '../../public/linkname.js'

// Links look like /shop-name/logitech-m331-silent-plus-1729804474454213697, or shop-id.tokopedia.com/pdp/name/number
// No picture or price: they aren't in the link, and we found no way for a web page to ask Tokopedia for them. See “Shops” in DESIGN.md.
export default {
  name: 'Tokopedia',
  owns: host => /(^|\.)tokopedia\.com$/.test(host),
  title([first, second = '']) {
    if (['find', 'search', 'p', 'discovery', 'category'].includes(first)) return [] // lists of products
    return wordsIn(second.replace(/-\d{15,}$/, ''), { codes: true })
  },
}
