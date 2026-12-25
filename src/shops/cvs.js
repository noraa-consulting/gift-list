import { askPage } from './page.js'
import { wordsIn } from '../../public/linkname.js'

const pictureHost = 'https://www.cvs.com'

// Links look like /shop/e-l-f-16hr-camo-concealer-prodid-2370023
// CVS lets other sites read its pages, but not every time. When it doesn't, the name comes from the link.
export default {
  name: 'CVS',
  owns: host => /(^|\.)cvs\.com$/.test(host),
  title(parts) {
    const last = parts.at(-1) ?? ''
    return /-prodid-\d+$/.test(last) ? wordsIn(last.replace(/-prodid-\d+$/, ''), { codes: true }) : []
  },
  ask: askPage(url => /-prodid-\d+$/.test(url.pathname), pictureHost),
  askHost: 'https://www.cvs.com',
  pictureHost,
}
