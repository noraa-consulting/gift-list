import { wordsIn } from '../../public/linkname.js'

// Links look like /shop/en/petcostore/product/kong-classic-dog-toy, some with an animal before the name
// No picture or price: they aren't in the link, and Petco turned our questions away, so we couldn't check.
export default {
  name: 'Petco',
  owns: host => /(^|\.)petco\.com$/.test(host),
  title: parts => parts.includes('product') ? wordsIn(parts.at(-1)) : [],
}
