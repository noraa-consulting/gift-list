import { wordsIn } from '../../public/linkname.js'

// Links look like /en-us/p/ua_sleeper_mens_hoodie/6025038/
// No picture or price: a picture’s address needs the colour, which the link leaves out, and Under Armour doesn’t let other sites read its pages.
export default {
  name: 'Under Armour',
  owns: host => /(^|\.)underarmour\.com$/.test(host),
  title(parts) {
    const p = parts.indexOf('p'), slug = p >= 0 && parts[p + 2] ? parts[p + 1] : ''
    return wordsIn(slug).map(w => w === 'ua' ? 'UA' : w)
  },
}
