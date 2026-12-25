import { wordsIn } from '../../public/linkname.js'

// Links look like /uk/shop/naushniki_jbl_tune_520bt_564_5997.html
// No picture or price: they aren't in the link, and Foxtrot turned our questions away, so we couldn't check.
export default {
  name: 'Foxtrot',
  owns: host => /(^|\.)foxtrot\.com\.ua$/.test(host),
  title(parts) {
    const at = parts.indexOf('shop'), page = at >= 0 ? parts[at + 1] : ''
    return page ? wordsIn(page.replace(/(_\d+_\d+)?\.html$/, '')) : [] // two numbers on the end are the shop's own
  },
}
