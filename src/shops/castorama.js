import { askPage } from './page.js'
import { wordsIn } from '../../public/linkname.js'

const pictureHost = 'https://media.castorama.fr'

// Links look like /detergent-oxygen-boost-bissell-contenance-1-litre/0011120185942_CAFR.prd, and categories end in cat_id_0008508.cat
export default {
  name: 'Castorama',
  owns: host => /(^|\.)castorama\.(fr|pl)$/.test(host),
  title: parts => wordsIn(parts.at(-2) ?? ''),
  ask: askPage(url => url.origin === 'https://www.castorama.fr' && /_CAFR\.prd$/.test(url.pathname), pictureHost),
  askHost: 'https://www.castorama.fr',
  pictureHost,
}
