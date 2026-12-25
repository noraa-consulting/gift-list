import { wordsIn } from '../../public/linkname.js'

// Links look like /en/fullight-flimeal-protein-shake-17-types-sweet-potato/info.html/pid.1136586856
// No picture or price: they aren't in the link, and YesStyle doesn't let other sites read its pages.
export default {
  name: 'YesStyle',
  owns: host => /(^|\.)yesstyle\.com$/.test(host),
  title(parts) {
    const info = parts.indexOf('info.html')
    return info > 0 ? wordsIn(parts[info - 1], { codes: true }) : []
  },
}
