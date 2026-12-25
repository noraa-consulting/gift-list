import { wordsIn } from '../../public/linkname.js'

// Links look like /us/en_US/equipment/…/trek-carback-radar-rear-bike-light/p/44797/
// No picture or price: the picture's address spells the name in a way the link doesn't, and we found no way for a web page to ask Trek for them.
export default {
  name: 'Trek',
  owns: host => /(^|\.)trekbikes\.com$/.test(host),
  title(parts) {
    const p = parts.lastIndexOf('p')
    return p > 0 ? wordsIn(parts[p - 1]) : []
  },
}
