import { wordsIn } from '../../public/linkname.js'

// Links look like /us/en/butcher-grid-gravity-radial-t9-tlr/p/1000297914
// No picture or price: they aren't in the link, and Specialized doesn't let other sites read its pages.
export default {
  name: 'Specialized',
  owns: host => /(^|\.)specialized\.com$/.test(host),
  title(parts) {
    const p = parts.lastIndexOf('p') // the name comes before it
    return p > 0 ? wordsIn(parts[p - 1], { codes: true }) : []
  },
}
