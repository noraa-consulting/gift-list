import { wordsIn } from '../../public/linkname.js'

// Links look like /jbl-t500-kulak-ustu-mikrofonlu-kulaklik-siyah-p-110262801
// No picture or price: they aren't in the link, and Teknosa turned our questions away, so we couldn't check.
export default {
  name: 'Teknosa',
  owns: host => /(^|\.)teknosa\.com$/.test(host),
  title(parts) {
    const last = parts.at(-1) ?? ''
    return /-p-\d+$/.test(last) ? wordsIn(last.replace(/-p-\d+$/, ''), { codes: true }) : []
  },
}
