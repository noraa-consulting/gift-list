import { wordsIn } from '../../public/linkname.js'

// Links look like /p/sony-wh-1000xm5-over-ear-kopfhoerer-C1634464512/, ending in OTTO's own code
// No picture or price: they aren't in the link, and we found no way for a web page to ask OTTO for them. See “Shops” in DESIGN.md.
export default {
  name: 'OTTO',
  owns: host => /(^|\.)otto\.de$/.test(host),
  title(parts) {
    const name = parts[parts.indexOf('p') + 1 || parts.length] ?? ''
    return wordsIn(name.replace(/(^|-)[CS]?[0-9A-Z]{7,}$/, ''), { codes: true })
  },
}
