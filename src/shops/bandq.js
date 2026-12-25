import { askPage } from './page.js'

const pictureHost = 'https://media.diy.com'

// Links look like /departments/tarmac-kiln-dried-paving-sand-large-bag-5m-/535484_BQ.prd
export default {
  name: 'B&Q',
  owns: host => /(^|\.)diy\.com$/.test(host),
  ask: askPage(url => /_BQ\.prd$/.test(url.pathname), pictureHost),
  askHost: 'https://www.diy.com',
  pictureHost,
}
