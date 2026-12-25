import { wordsIn } from '../../public/linkname.js'

// Links look like /product/ambrane-ack-01-20-in-1-productivity-cleaning-kit-grey-me9xi8-9322226
// No picture or price: they aren't in the link, and Reliance Digital turned our questions away, so we couldn't check for another way.
export default {
  name: 'Reliance Digital',
  owns: host => /(^|\.)reliancedigital\.in$/.test(host),
  // The name ends in two codes of the shop's own. Other numbers, such as 10000, belong to the name.
  title(parts) {
    return parts[0] === 'product' && parts[1] ? wordsIn(parts[1].replace(/-[a-z0-9]{6}-\d+$/, ''), { codes: true }) : []
  },
}
