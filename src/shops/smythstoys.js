import { wordsIn } from '../../public/linkname.js'

// Links look like /uk/en-gb/toys/disney/lego-disney/lego-disney-43249-lilo-and-stitch-set/p/232240
// No picture or price: they aren't in the link, and Smyths Toys turned our questions away, so we couldn't check.
export default {
  name: 'Smyths Toys',
  owns: host => /(^|\.)smythstoys\.com$/.test(host),
  title(parts) {
    const p = parts.lastIndexOf('p')
    return p > 0 ? wordsIn(parts[p - 1], { codes: true }) : [] // the name comes before the /p/
  },
}
