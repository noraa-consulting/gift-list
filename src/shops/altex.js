import { wordsIn } from '../../public/linkname.js'
import { askPage } from './page.js'

const pictureHost = 'https://lcdn.altex.ro'

// Links look like /consola-nintendo-switch-2-joy-con/cpd/CONNS20012/
export default {
  name: 'Altex',
  owns: host => /(^|\.)altex\.ro$/.test(host),
  title(parts) {
    const cpd = parts.indexOf('cpd')
    return cpd > 0 ? wordsIn(parts[cpd - 1], { codes: true }) : []
  },
  ask: askPage(url => /\/cpd\//.test(url.pathname), pictureHost),
  askHost: 'https://altex.ro',
  pictureHost,
}
