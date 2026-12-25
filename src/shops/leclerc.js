import { askPage } from './page.js'

const pictureHost = 'https://media.e.leclerc'

// Links look like /fp/champagne-vranken-fondateur-brut-75-cl-3253950000492
export default {
  name: 'E.Leclerc',
  owns: host => /(^|\.)e\.leclerc$/.test(host),
  // Pictures are filed under the 13-digit barcode number at the end.
  picture(url) {
    const number = url.pathname.match(/^\/fp\/[^/]+-(\d{13})\/?$/)?.[1]
    return number ? `${pictureHost}/${number}_1` : ''
  },
  pictureHost,
  anonymous: true,
  ask: askPage(url => /^\/fp\//.test(url.pathname), pictureHost),
  askHost: 'https://www.e.leclerc',
}
