import { askPage } from './page.js'

const pictureHost = 'https://media.diy.com'

// Links look like /departments/tarmac-kiln-dried-paving-sand-large-bag-5m-/535484_BQ.prd
// B&Q often refuses to let other sites read its pages. It answered on 25 December 2026, then refused every time later that day.
// We still ask, in case it answers. When it doesn't, the name comes from the link.
export default {
  name: 'B&Q',
  owns: host => /(^|\.)diy\.com$/.test(host),
  ask: askPage(url => /_BQ\.prd$/.test(url.pathname), pictureHost),
  askHost: 'https://www.diy.com',
  pictureHost,
}
