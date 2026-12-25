import { wordsIn } from '../../public/linkname.js'

// Links look like /jbl-tune-520bt-kulaklik-siyah-pm-HBC00004D5WTX, sometimes ending in -yorumlari (reviews)
// No picture or price: they aren't in the link, and we found no way for a web page to ask Hepsiburada for them. See “Shops” in DESIGN.md.
export default {
  name: 'Hepsiburada',
  owns: host => /(^|\.)hepsiburada\.com$/.test(host),
  title(parts) {
    const code = /-pm?-[a-z0-9]+(-yorumlari)?$/i
    return wordsIn(parts.find(p => code.test(p))?.replace(code, '') ?? '', { codes: true })
  },
}
