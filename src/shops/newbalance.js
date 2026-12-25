import { wordsIn } from '../../public/linkname.js'

// Links look like /pd/574/U574V2-42730.html
// No picture or price: the picture's address isn't known from the link, and New Balance answers other sites with a check for robots or an error.
export default {
  name: 'New Balance',
  owns: host => /(^|\.)newbalance\.com$/.test(host),
  title(parts) {
    const at = parts.indexOf('pd'), words = at >= 0 && parts[at + 2] ? wordsIn(parts[at + 1], { codes: true }) : []
    return words.length && !words.some(w => /[a-z]{2}/i.test(w)) ? ['New', 'Balance', ...words] : words // “574” alone says little
  },
}
