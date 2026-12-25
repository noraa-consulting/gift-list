import { wordsIn } from '../../public/linkname.js'

// Links look like /jbl-tune-770nc-vezetek-nelkuli-fejhallgato-fekete-jblt770ncblk/pd/DCYN1BYBM/
// No picture or price: they aren't in the link, and we found no way for a web page to ask eMAG for them. See “Shops” in DESIGN.md.
export default {
  name: 'eMAG',
  owns: host => /(^|\.)emag\.(ro|hu|bg)$/.test(host),
  title(parts) {
    const name = parts[parts.indexOf('pd') - 1] ?? ''
    return wordsIn(name.replace(/-(?=[a-z]*\d)[a-z\d]{8,}$/, ''), { codes: true }) // the maker's own code often comes last
  },
}
