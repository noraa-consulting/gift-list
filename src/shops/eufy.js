import { wordsIn } from '../../public/linkname.js'

// Links look like /products/t210t111-eufy-robot-vacuum-omni-s2-pro
// No picture or price: they aren't in the link, and we found no way for a web page to ask eufy for them.
export default {
  name: 'eufy',
  owns: host => /(^|\.)eufy\.com$/.test(host),
  // A bundle's link is only a list of part numbers.
  title: parts => parts[0] === 'products' && parts[1] && !parts[1].startsWith('bundle-') ? wordsIn(parts[1]) : [],
}
