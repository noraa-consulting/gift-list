import { wordsIn } from '../../public/linkname.js'


// Links look like /shop/pdp/coma-inducer-oversized-comforter-set/1730203047317443078. Some leave the name out.
export default {
  name: 'TikTok Shop',
  owns: host => /(^|\.)tiktok\.com$/.test(host),
  title(parts) {
    const pdp = parts.indexOf('pdp')
    return pdp >= 0 && parts[pdp + 2] ? wordsIn(parts[pdp + 1]) : [] // anything else is a video or somebody's page
  },
}
