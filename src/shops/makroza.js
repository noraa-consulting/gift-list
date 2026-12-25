import { wordsIn } from '../../public/linkname.js'

// Links look like /samsung-165-cm-65-inch-mini-led-smart-tv/p/itma7ebdee3fb024?pid=TVLHPFPWEQT3QGSS
// No picture or price: they aren't in the link, and Makro turned our questions away, so we couldn't check for another way.
export default {
  name: 'Makro South Africa',
  owns: host => /(^|\.)makro\.co\.za$/.test(host),
  // The name comes just before "p".
  title(parts) {
    const p = parts.lastIndexOf('p')
    return p > 0 ? wordsIn(parts[p - 1], { codes: true }) : []
  },
}
