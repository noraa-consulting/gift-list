import { wordsIn } from '../../public/linkname.js'

// Links look like /us/en/p/women/jeans/flare-bootcut-jeans/ae-super-high-waisted-flare-jean/1436_5865_927
// No picture or price: American Eagle turned our questions away, so we couldn’t check whether the link leads to either.
export default {
  name: 'American Eagle',
  owns: host => /(^|\.)ae\.com$/.test(host),
  title(parts) {
    return parts.includes('p') ? wordsIn(parts.at(-2)) : [] // the last piece is only numbers
  },
}
