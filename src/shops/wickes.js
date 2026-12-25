import { wordsIn } from '../../public/linkname.js'

// Links look like /Wickes-Multipurpose-Drill-Bit---6-x-100mm/p/215661
// No picture or price: they aren't in the link, and Wickes turned our questions away, so we couldn't check.
export default {
  name: 'Wickes',
  owns: host => /(^|\.)wickes\.co\.uk$/.test(host),
  title(parts) {
    const p = parts.indexOf('p')
    return p > 0 ? wordsIn(parts[p - 1], { codes: true }) : []
  },
}
