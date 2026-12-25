import { wordsIn } from '../../public/linkname.js'

// Links look like /product/smartfon-samsung-galaxy-a07-sm-a075f-128gb-4gb-chernyi-3g-4g-...-2125585/
// No picture or price: they aren't in the link, and Citilink didn't answer our questions, so we couldn't check.
export default {
  name: 'Ситилинк',
  owns: host => /(^|\.)citilink\.ru$/.test(host),
  title(parts) { // a phone's link goes on to list its networks and screen, which is left off
    return parts[0] === 'product' ? wordsIn((parts[1] ?? '').replace(/-[345]g-.*$/, '')) : []
  },
}
