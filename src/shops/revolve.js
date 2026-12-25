import { askPage } from './page.js'
import { wordsIn } from '../../public/linkname.js'

const pictureHost = 'https://is8.revolveassets.com'

// Links look like /splendid-drape-mini-dress-in-navy/dp/SPLENDID-WD677/
// REVOLVE lets other sites read its pages, but not every time. When it doesn't, the name comes from the link.
export default {
  name: 'REVOLVE',
  owns: host => /(^|\.)revolve\.com$/.test(host),
  title(parts) {
    const dp = parts.indexOf('dp')
    return dp > 0 && parts[dp - 1] !== 'product_name' ? wordsIn(parts[dp - 1], { codes: true }) : []
  },
  ask: askPage(url => /\/dp\/[\w-]+\/?$/.test(url.pathname), pictureHost),
  askHost: 'https://www.revolve.com',
  pictureHost,
}
