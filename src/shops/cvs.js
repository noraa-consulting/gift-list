import { wordsIn } from '../../public/linkname.js'

// Links look like /shop/e-l-f-16hr-camo-concealer-prodid-2370023
// No picture or price: they aren't in the link, and CVS turned our questions away, so we couldn't check for another way.
export default {
  name: 'CVS',
  owns: host => /(^|\.)cvs\.com$/.test(host),
  title(parts) {
    const last = parts.at(-1) ?? ''
    return /-prodid-\d+$/.test(last) ? wordsIn(last.replace(/-prodid-\d+$/, ''), { codes: true }) : []
  },
}
