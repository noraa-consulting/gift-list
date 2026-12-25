import { wordsIn } from '../../public/linkname.js'

// Links look like artist.bandcamp.com/album/goosebump, and the same with "track" or "merch"
export default {
  name: 'Bandcamp',
  owns: host => /(^|\.)bandcamp\.com$/.test(host),
  title: ([kind, name = '']) => /^(album|track|merch)$/.test(kind) ? wordsIn(name, { codes: true }) : [], // one word is often the whole name
}
