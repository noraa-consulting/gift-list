import { askPage } from './page.js'

const pictureHost = 'https://static.dafiti.com.br'

// Links look like /Vestido-Tennis-Branco-1055453.html
export default {
  name: 'Dafiti',
  owns: host => /(^|\.)dafiti\.(com\.br|com\.ar|com\.co|cl)$/.test(host),
  ask: askPage(url => url.origin === 'https://www.dafiti.com.br' && /-\d+\.html$/.test(url.pathname), pictureHost),
  askHost: 'https://www.dafiti.com.br',
  pictureHost,
}
