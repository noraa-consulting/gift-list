import { askPage } from './page.js'
import { wordsIn } from '../../public/linkname.js'

const pictureHost = 'https://media.tatacroma.com'

// Links look like /croma-19l-oven-toaster-grill-with-rotisserie-black-/p/317256
export default {
  name: 'Croma',
  owns: host => /(^|\.)croma\.com$/.test(host),
  title(parts) {
    return parts[1] === 'p' ? wordsIn(parts[0]) : []
  },
  ask: askPage(url => /\/p\/\d+$/.test(url.pathname), pictureHost),
  askHost: 'https://www.croma.com',
  pictureHost,
}
