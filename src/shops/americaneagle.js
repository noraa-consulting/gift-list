import { wordsIn } from '../../public/linkname.js'

// Links look like /us/en/p/women/jeans/flare-bootcut-jeans/ae-super-high-waisted-flare-jean/1436_5865_927
// No picture or price: they aren’t in the link, and American Eagle doesn’t let other sites read its pages.
export default {
  name: 'American Eagle',
  owns: host => /(^|\.)ae\.com$/.test(host),
  title(parts) {
    return parts.includes('p') ? wordsIn(parts.at(-2)) : [] // the last piece is only numbers
  },
}
