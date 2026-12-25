import { wordsIn } from '../../public/linkname.js'

// Links look like /assortiment/weber-compact-kettle-houtskool-bbq-metaal-zwart-47-cm/p/B382607
// No picture or price: they aren't in the link, and GAMMA turned our questions away, so we couldn't check for another way.
export default {
  name: 'GAMMA',
  owns: host => /(^|\.)gamma\.nl$/.test(host),
  title(parts) {
    const p = parts.indexOf('p')
    return p > 0 ? wordsIn(parts[p - 1], { codes: true }) : []
  },
}
