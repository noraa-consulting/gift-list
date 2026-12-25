import { wordsIn } from '../../public/linkname.js'

// Links look like /us/samba-og-shoes/B75806.html
// No picture or price: they aren’t in the link, and adidas turned our questions away, so we couldn’t check for another way.
export default {
  name: 'adidas',
  owns: host => /(^|\.)adidas\.com$/.test(host),
  title: parts => /\.html$/.test(parts.at(-1) ?? '') && parts.length > 1 ? wordsIn(parts.at(-2)) : [],
}
