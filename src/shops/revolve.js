import { wordsIn } from '../../public/linkname.js'

// Links look like /splendid-drape-mini-dress-in-navy/dp/SPLENDID-WD677/
// No picture or price: REVOLVE turned our questions away, so we couldn’t check.
export default {
  name: 'REVOLVE',
  owns: host => /(^|\.)revolve\.com$/.test(host),
  title(parts) {
    const dp = parts.indexOf('dp')
    return dp > 0 && parts[dp - 1] !== 'product_name' ? wordsIn(parts[dp - 1], { codes: true }) : []
  },
}
