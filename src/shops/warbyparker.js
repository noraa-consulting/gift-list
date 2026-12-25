import { askPage } from './page.js'
import { wordsIn } from '../../public/linkname.js'

const pictureHost = 'https://i.warbycdn.com'

// Links look like /eyeglasses/durand/rose-water: the frame, then the colour
// Warby Parker sometimes turns the question away. Then the name comes from the link.
export default {
  name: 'Warby Parker',
  owns: host => /(^|\.)warbyparker\.com$/.test(host),
  title(parts) {
    return parts.length > 2 ? parts.slice(1, 3).flatMap(p => wordsIn(p)) : []
  },
  ask: askPage(url => /^\/(eyeglasses|sunglasses)\/[^/]+\/[^/]+/.test(url.pathname), pictureHost, picture => picture && `${picture}?width=600`),
  askHost: 'https://www.warbyparker.com',
  pictureHost,
}
