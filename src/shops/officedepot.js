import { askPage } from './page.js'

const pictureHost = 'https://media.officedepot.com'

// Links look like /a/products/196517/Boise-X-9-Multi-Use-Printer/
export default {
  name: 'Office Depot',
  owns: host => /(^|\.)officedepot\.com$/.test(host),
  // Pictures are filed under the product number.
  picture(url) {
    const number = url.pathname.match(/^\/a\/products\/(\d+)(?=\/|$)/)?.[1]
    return number ? `${pictureHost}/images/f_auto,q_auto,e_sharpen,h_450/products/${number}/${number}_o01` : ''
  },
  pictureHost,
  anonymous: true,
  ask: askPage(url => /^\/a\/products\/\d/.test(url.pathname), pictureHost),
  askHost: 'https://www.officedepot.com',
}
