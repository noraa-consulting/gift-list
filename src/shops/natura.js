import { askPage } from './page.js'

const pictureHost = 'https://production.na01.natura.com'

// Links look like /p/desodorante-perfume-essencial-masculino-100-ml/NATBRA-76420
export default {
  name: 'Natura',
  owns: host => /(^|\.)natura\.com\.br$/.test(host),
  ask: askPage(url => /^\/p\/[^/]+\/NATBRA-\d+$/.test(url.pathname), pictureHost),
  askHost: 'https://www.natura.com.br',
  pictureHost,
}
