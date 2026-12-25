import { wordsIn } from '../../public/linkname.js'

// Links look like /clothing/sweaters/catl000012/everyday-sweater/758100.html, sometimes without the name
// No picture or price: they aren't in the link, and LOFT turned our question away, so we couldn't check for another way.
export default {
  name: 'LOFT',
  owns: host => /(^|\.)loft\.com$/.test(host),
  title(parts) {
    const name = /^\d+\.html$/.test(parts.at(-1)) ? parts.at(-2) ?? '' : ''
    return /^catl?\d+$/i.test(name) ? [] : wordsIn(name, { codes: true })
  },
}
