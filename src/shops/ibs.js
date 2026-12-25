import { wordsIn } from '../../public/linkname.js'

// Links look like /breve-storia-della-conoscenza-dal-libro-massimo-polidoro/e/9788807175855
// No picture or price: IBS turned our question away, so we couldn't check what picture address works or ask for a price.
export default {
  name: 'IBS',
  owns: host => /(^|\.)ibs\.it$/.test(host),
  title(parts) {
    const e = parts.indexOf('e')
    return e > 0 ? wordsIn(parts[e - 1], { codes: true }) : []
  },
}
