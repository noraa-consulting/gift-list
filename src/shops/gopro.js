import { wordsIn } from '../../public/linkname.js'

// Links look like /en/us/shop/mounts-accessories/ultra-wide-lens-mod/AEWAL-001.html
// No picture or price: they aren’t in the link, and we found no way for a web page to ask GoPro for them.
export default {
  name: 'GoPro',
  owns: host => /(^|\.)gopro\.com$/.test(host),
  // The name is the part before the product code.
  title: parts => /\.html$/.test(parts.at(-1) ?? '') && parts.length > 1 ? wordsIn(parts.at(-2)) : [],
}
