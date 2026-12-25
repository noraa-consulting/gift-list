import { askPage } from './page.js'

const pictureHost = 'https://product-data.raiadrogasil.io'

// Links look like /buscopan-composto-gotas-20ml-1058271.html
export default {
  name: 'Drogasil',
  owns: host => /(^|\.)drogasil\.com\.br$/.test(host),
  ask: askPage(url => /\.html$/.test(url.pathname), pictureHost),
  askHost: 'https://www.drogasil.com.br',
  pictureHost,
}
