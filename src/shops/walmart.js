import { wordsIn } from '../../public/linkname.js'


// Links look like /ip/LEGO-Classic-Medium-Creative-Brick-Box/41004055, or only /ip/41004055
export default {
  name: 'Walmart',
  owns: host => /(^|\.)walmart\.(com|ca)$/.test(host),
  title(parts) {
    const ip = parts.indexOf('ip')
    return ip >= 0 && parts[ip + 2] && parts[ip + 1] !== 'seort' ? wordsIn(parts[ip + 1], { codes: true }) : [] // "seort" stands in for a missing name
  },
}
