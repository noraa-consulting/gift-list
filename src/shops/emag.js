import { wordsIn } from '../../public/linkname.js'

// Links look like /jbl-tune-770nc-vezetek-nelkuli-fejhallgato-fekete-jblt770ncblk/pd/DCYN1BYBM/
export default {
  name: 'eMAG',
  owns: host => /(^|\.)emag\.(ro|hu|bg)$/.test(host),
  title(parts) {
    const name = parts[parts.indexOf('pd') - 1] ?? ''
    return wordsIn(name.replace(/-(?=[a-z]*\d)[a-z\d]{8,}$/, ''), { codes: true }) // the maker's own code often comes last
  },
}
