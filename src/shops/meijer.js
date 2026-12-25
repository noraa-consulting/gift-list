import { wordsIn } from '../../public/linkname.js'

// Links look like /shopping/product/lego-game-boy-building-set-for-adults-ages-18-72046/67341940575.html
// No picture: the address we could build from the link's number didn't work for the other products we tried.
// No price: it isn't in the link, and Meijer doesn't let other sites read its pages.
export default {
  name: 'Meijer',
  owns: host => /(^|\.)meijer\.com$/.test(host),
  // Some links have only a count, such as "382-count", where the name would be.
  title(parts) {
    const words = parts[parts.indexOf('product') + 1] ?? ''
    return parts.includes('product') && !/^\d+-count$/.test(words) ? wordsIn(words, { codes: true }) : []
  },
}
