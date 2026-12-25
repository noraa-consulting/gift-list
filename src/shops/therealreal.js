import { wordsIn } from '../../public/linkname.js'

// Links look like /products/women/handbags/shoulder-bags/chanel-classic-medium-double-flap-bag-tmiy9
// No picture or price: they aren't in the link, and we found no way for a web page to ask The RealReal for them. See “Shops” in DESIGN.md.
export default {
  name: 'The RealReal',
  owns: host => /(^|\.)therealreal\.com$/.test(host),
  title: parts => parts[0] === 'products' && parts.length > 2 ? wordsIn(parts.at(-1).replace(/-[a-z0-9]+$/i, '')) : [], // the last piece is a code
}
