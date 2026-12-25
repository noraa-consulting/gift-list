import { wordsIn } from '../../public/linkname.js'
import { ask, askHost, pictureHost } from './microsoft-store.js'

// Links look like /en-US/games/store/forza-horizon-5-standard-edition/9NKX70BBCDRN
export default {
  name: 'Xbox',
  owns: host => /(^|\.)xbox\.com$/.test(host),
  title(parts) {
    const store = parts.indexOf('store')
    return wordsIn((store >= 0 ? parts[store + 1] : parts.at(-1)) ?? '', { codes: true })
  },
  ask,
  askHost,
  pictureHost,
}
