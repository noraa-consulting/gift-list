import { wordsIn } from '../../public/linkname.js'

// Links look like /us/samba-og-shoes/B75806.html
// No picture or price: they aren’t in the link, and adidas answers other sites with a check for robots or an error.
export default {
  name: 'adidas',
  owns: host => /(^|\.)adidas\.com$/.test(host),
  title: parts => /\.html$/.test(parts.at(-1) ?? '') && parts.length > 1 ? wordsIn(parts.at(-2)) : [],
}
