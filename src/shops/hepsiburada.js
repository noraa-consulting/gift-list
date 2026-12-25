import { askPage } from './page.js'
import { wordsIn } from '../../public/linkname.js'

const pictureHost = 'https://productimages.hepsiburada.net'

// Links look like /jbl-tune-520bt-kulaklik-siyah-pm-HBC00004D5WTX, sometimes ending in -yorumlari (reviews)
export default {
  name: 'Hepsiburada',
  owns: host => /(^|\.)hepsiburada\.com$/.test(host),
  title(parts) {
    const code = /-pm?-[a-z0-9]+(-yorumlari)?$/i
    return wordsIn(parts.find(p => code.test(p))?.replace(code, '') ?? '', { codes: true })
  },
  ask: askPage(url => /-pm?-[a-z0-9]+$/i.test(url.pathname), pictureHost),
  askHost: 'https://www.hepsiburada.com',
  pictureHost,
}
