import { askPage } from './page.js'
import { wordsIn } from '../../public/linkname.js'

const pictureHost = 'https://cdn.grofers.com', details = askPage(url => /^\/prn\/[^/]+\/prid\/\d+\/?$/.test(url.pathname), pictureHost)

// Links look like /prn/zomato-gift-card-instant-voucher/prid/578497
// No price: Blinkit's depends on where the buyer lives, which we don't know.
export default {
  name: 'Blinkit',
  owns: host => /(^|\.)blinkit\.com$/.test(host),
  title(parts) {
    const i = parts.indexOf('prn')
    return i >= 0 && parts[i + 1] ? wordsIn(parts[i + 1], { codes: true }) : []
  },
  async ask(url) {
    const said = await details(url)
    return said && { ...said, price: '' }
  },
  askHost: 'https://blinkit.com',
  pictureHost,
}
