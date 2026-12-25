import { askPage } from './page.js'
import { wordsIn } from '../../public/linkname.js'

const pictureHost = 'https://pics.walgreens.com'

// Links look like /store/c/walgreens-adults-multivitamin-tablets-(200-days)/ID=prod6377739-product
export default {
  name: 'Walgreens',
  owns: host => /(^|\.)walgreens\.com$/.test(host),
  title(parts) {
    const at = parts.indexOf('c')
    return at >= 0 && parts[at + 1] ? wordsIn(parts[at + 1], { codes: true }) : []
  },
  ask: askPage(url => /\/ID=\w+-product$/.test(url.pathname), pictureHost),
  askHost: 'https://www.walgreens.com',
  pictureHost,
}
