import { wordsIn } from '../../public/linkname.js'

// Links look like /shop-name/logitech-m331-silent-plus-1729804474454213697, or shop-id.tokopedia.com/pdp/name/number
export default {
  name: 'Tokopedia',
  owns: host => /(^|\.)tokopedia\.com$/.test(host),
  title([first, second = '']) {
    if (['find', 'search', 'p', 'discovery', 'category'].includes(first)) return [] // lists of products
    return wordsIn(second.replace(/-\d{15,}$/, ''), { codes: true })
  },
}
