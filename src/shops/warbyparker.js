import { wordsIn } from '../../public/linkname.js'

// Links look like /eyeglasses/durand/rose-water: the frame, then the colour
// No picture or price: they aren't in the link, and Warby Parker turned our questions away, so we couldn't check for them.
export default {
  name: 'Warby Parker',
  owns: host => /(^|\.)warbyparker\.com$/.test(host),
  title(parts) {
    return parts.length > 2 ? parts.slice(1, 3).flatMap(p => wordsIn(p)) : []
  },
}
