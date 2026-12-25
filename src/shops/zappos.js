import { wordsIn } from '../../public/linkname.js'

// Links look like /p/ugg-chunky-rib-striped-scarf-turaco-blue-multi-stripe/product/10081837/color/1151600
// No picture or price: they aren’t in the link, and Zappos doesn’t let other sites read its pages.
export default {
  name: 'Zappos',
  owns: host => /(^|\.)zappos\.com$/.test(host),
  title: parts => parts[0] === 'p' && parts[2] === 'product' ? wordsIn(parts[1]) : [],
}
