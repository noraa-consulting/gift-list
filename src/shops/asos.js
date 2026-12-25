import { wordsIn } from '../../public/linkname.js'

// Links look like /us/asos-design/asos-design-drape-mini-dress-in-white-and-blue/prd/206123156
export default {
  name: 'ASOS',
  owns: host => /(^|\.)asos\.com$/.test(host),
  title(parts) {
    const name = parts[parts.indexOf('prd') - 1] ?? ''
    return name.includes('-') ? wordsIn(name, { codes: true }) : [] // without a name, that's the country
  },
}
