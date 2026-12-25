import { wordsIn } from '../../public/linkname.js'

// Links look like /breve-storia-della-conoscenza-dal-libro-massimo-polidoro/e/9788807175855
// No picture or price: they aren’t in the link, and IBS doesn’t let other sites read its pages.
export default {
  name: 'IBS',
  owns: host => /(^|\.)ibs\.it$/.test(host),
  title(parts) {
    const e = parts.indexOf('e')
    return e > 0 ? wordsIn(parts[e - 1], { codes: true }) : []
  },
}
