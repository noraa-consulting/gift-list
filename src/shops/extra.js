import { wordsIn } from '../../public/linkname.js'

// Links look like /samsung-smart-tv-50-quot-uhd-4k-50du7700/p/1566549178
// No picture or price: they aren't in the link, and we found no way for a web page to ask Extra for them. See “Shops” in DESIGN.md.
export default {
  name: 'Extra',
  owns: host => /(^|\.)extra\.com\.br$/.test(host),
  title(parts) {
    const name = parts[parts.indexOf('p') - 1] ?? ''
    return wordsIn(name.replace(/(\d)-quot(?=-|$)/g, '$1"'), { codes: true }) // "quot" was an inch mark
  },
}
