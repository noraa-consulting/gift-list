import { wordsIn } from '../../public/linkname.js'

// Links look like artist.bandcamp.com/album/goosebump, and the same with "track" or "merch"
// No picture or price: they aren't in the link, and we found no way for a web page to ask Bandcamp for them. See “Shops” in DESIGN.md.
export default {
  name: 'Bandcamp',
  owns: host => /(^|\.)bandcamp\.com$/.test(host),
  title: ([kind, name = '']) => /^(album|track|merch)$/.test(kind) ? wordsIn(name, { codes: true }) : [], // one word is often the whole name
}
