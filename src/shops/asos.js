import { wordsIn } from '../../public/linkname.js'

// Links look like /us/asos-design/asos-design-drape-mini-dress-in-white-and-blue/prd/206123156
// No picture or price: they aren't in the link, and we found no way for a web page to ask ASOS for them. See “Shops” in DESIGN.md.
export default {
  name: 'ASOS',
  owns: host => /(^|\.)asos\.com$/.test(host),
  title(parts) {
    const name = parts[parts.indexOf('prd') - 1] ?? ''
    return name.includes('-') ? wordsIn(name, { codes: true }) : [] // without a name, that's the country
  },
}
