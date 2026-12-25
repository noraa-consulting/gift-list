import { wordsIn } from '../../public/linkname.js'

// Links look like /croma-19l-oven-toaster-grill-with-rotisserie-black-/p/317256
// No picture or price: they aren’t in the link, and Croma turned our questions about products away, so we couldn’t check for another way.
export default {
  name: 'Croma',
  owns: host => /(^|\.)croma\.com$/.test(host),
  title(parts) {
    return parts[1] === 'p' ? wordsIn(parts[0]) : []
  },
}
