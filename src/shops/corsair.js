import { wordsIn } from '../../public/linkname.js'
import { askPage } from './page.js'

const pictureHost = 'https://assets.corsair.com'

// Links look like /us/en/p/monitors/cc-9011306-ww/xeneon-edge-14-5-lcd-touchscreen-cc-9011306-ww
export default {
  name: 'Corsair',
  owns: host => /(^|\.)corsair\.com$/.test(host),
  // The last piece ends in the product's code, which is also the piece before it.
  title(parts) {
    const p = parts.indexOf('p'), code = parts[p + 2], slug = parts[p + 3]
    return p >= 0 && slug ? wordsIn(slug.toLowerCase().replace(`-${code.toLowerCase()}`, ''), { codes: true }) : []
  },
  ask: askPage(url => /\/p\//.test(url.pathname), pictureHost),
  askHost: 'https://www.corsair.com',
  pictureHost,
}
