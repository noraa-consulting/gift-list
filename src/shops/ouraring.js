import { wordsIn } from '../../public/linkname.js'
import { askPage } from './page.js'

const pictureHost = 'https://ourahealth.imgix.net'

// Links look like /store/rings/oura-ring-4/silver
export default {
  name: 'Oura',
  owns: host => /(^|\.)(ouraring|oura)\.com$/.test(host),
  title(parts) {
    const i = parts.indexOf('rings')
    return parts[0] === 'store' && i > 0 ? parts.slice(i + 1).flatMap(p => wordsIn(p)) : []
  },
  ask: askPage(url => /^\/store\/rings\//.test(url.pathname), pictureHost),
  askHost: 'https://ouraring.com',
  pictureHost,
}
