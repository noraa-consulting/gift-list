import { wordsIn } from '../../public/linkname.js'

// Links look like /en-us/p/men/footwear-10039/mens-timberland-premium-6-inch-waterproof-boot-TB110061713
// No picture or price: Timberland turned our questions away, so we couldn’t check.
export default {
  name: 'Timberland',
  owns: host => /(^|\.)timberland\.com$/.test(host),
  title: parts => parts.includes('p') ? wordsIn(parts.at(-1)) : [],
}
