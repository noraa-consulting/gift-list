import { askPage } from './page.js'
import { wordsIn } from '../../public/linkname.js'

const pictureHost = 'https://static.nike.com'

// Links look like /t/jordan-brooklyn-mens-oversized-fleece-pullover-hoodie-e9HjcDLe/IM8911-360
// Nike lets other sites read its pages, but not every time. When it doesn't, the name comes from the link.
export default {
  name: 'Nike',
  owns: host => /(^|\.)nike\.com$/.test(host),
  // The words end in Nike's own eight-character code, which mixes small letters with capitals or numbers.
  title(parts) {
    const t = parts.indexOf('t')
    return t >= 0 && parts[t + 1] ? wordsIn(parts[t + 1].replace(/-(?=\w*[a-z])(?=\w*[A-Z0-9])\w{8}$/, ''), { codes: true }) : []
  },
  ask: askPage(url => /\/t\/[^/]+\/[\w-]+$/.test(url.pathname), pictureHost),
  askHost: 'https://www.nike.com',
  pictureHost,
}
