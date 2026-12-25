import { wordsIn } from '../../public/linkname.js'

// Links look like /Product/Detail/H-150/Hand-Held-Tape-Dispensers/Uline-Industrial-Side-Loader-Tape-Dispenser-2
// No picture or price: Uline answered our questions with an error, so we couldn’t check whether the link leads to either.
export default {
  name: 'Uline',
  owns: host => /(^|\.)uline\.com$/.test(host),
  title(parts) {
    return parts[0] === 'Product' && parts[4] ? wordsIn(parts[4], { codes: true }) : []
  },
}
