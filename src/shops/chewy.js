import { wordsIn } from '../../public/linkname.js'

// Links look like /kong-puppy-chew-dog-toy/dp/38489
// No picture or price: Chewy turned our questions away, so we couldn’t check.
export default {
  name: 'Chewy',
  owns: host => /(^|\.)chewy\.com$/.test(host),
  title(parts) {
    const dp = parts.indexOf('dp')
    return dp > 0 ? wordsIn(parts[dp - 1], { codes: true }) : []
  },
}
