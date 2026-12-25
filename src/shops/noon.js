import { wordsIn } from '../../public/linkname.js'

// Links look like /uae-en/airpods-pro-2nd-generation-with-magsafe-case-usb-c-white/N53437240A/p/
export default {
  name: 'noon',
  owns: host => /(^|\.)noon\.com$/.test(host),
  title(parts) {
    const at = parts.lastIndexOf('p') - 2
    return at > 0 ? wordsIn(parts[at], { codes: true }) : [] // the first piece is only the country
  },
}
