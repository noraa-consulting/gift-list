import { askPage } from './page.js'

const pictureHost = 'https://product-data.raiadrogasil.io'

// Links look like /pampers-premium-care-tamanho-grande-com-68-tiras.html
export default {
  name: 'Droga Raia',
  owns: host => /(^|\.)drogaraia\.com\.br$/.test(host),
  ask: askPage(url => /\.html$/.test(url.pathname), pictureHost),
  askHost: 'https://www.drogaraia.com.br',
  pictureHost,
}
