import { wordsIn } from '../../public/linkname.js'

// Links look like /shop/@dandingeroz/design/the-snow-fox-and-the-long-night, sometimes with the kind of thing after it
// No picture or price: they aren't in the link, and Threadless turned our questions away, so we couldn't check.
export default {
  name: 'Threadless',
  owns: host => /(^|\.)threadless\.com$/.test(host),
  title(parts) {
    const at = parts.indexOf('design')
    return at >= 0 && parts[at + 1] ? wordsIn(parts[at + 1]) : []
  },
}
