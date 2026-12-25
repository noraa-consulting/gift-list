import { wordsIn } from '../../public/linkname.js'

// Links look like /p/flameless-led-taper-candles-2-pack-474738.html
// No picture or price: pictures aren't always filed under the number in the link, and World Market doesn't let other sites read its pages.
export default {
  name: 'World Market',
  owns: host => /(^|\.)worldmarket\.com$/.test(host),
  title(parts) { // the number at the end can be as short as "112"
    return parts[0] === 'p' ? wordsIn((parts[1] ?? '').replace(/-\d+(\.html)?$/, ''), { codes: true }) : []
  },
}
