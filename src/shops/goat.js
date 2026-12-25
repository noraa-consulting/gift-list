import { wordsIn } from '../../public/linkname.js'

// Links look like /sneakers/air-jordan-1-retro-high-og-unc-toe-dz5485-400, ending in the maker's own code
export default {
  name: 'GOAT',
  owns: host => /(^|\.)goat\.com$/.test(host),
  title: parts => parts.length > 1 ? wordsIn(parts.at(-1).replace(/-([a-z]{2}\d{4}|\d{6})(-\d{3})?$/i, '')) : [],
}
