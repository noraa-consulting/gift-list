import { wordsIn } from '../../public/linkname.js'

// Links look like /gasnice/kidde-flameout-500ml.bhtml
// No picture or price: they aren't in the link, and RTV Euro AGD turned our questions away, so we couldn't check for another way.
export default {
  name: 'RTV Euro AGD',
  owns: host => /(^|\.)euro\.com\.pl$/.test(host),
  title(parts) {
    const last = parts.at(-1) ?? ''
    return last.endsWith('.bhtml') ? wordsIn(last.slice(0, -6), { codes: true }) : []
  },
}
