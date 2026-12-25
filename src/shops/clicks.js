import { wordsIn } from '../../public/linkname.js'

// Links look like /eucerin_sun-oil-control-ultra-light-daily-serum-spf50-30ml/p/408706
// No picture or price: they aren't in the link, and Clicks turned our questions away, so we couldn't check for another way.
export default {
  name: 'Clicks',
  owns: host => /(^|\.)clicks\.co\.za$/.test(host),
  title(parts) {
    const p = parts.indexOf('p')
    return p > 0 ? wordsIn(parts[p - 1], { codes: true }) : []
  },
}
