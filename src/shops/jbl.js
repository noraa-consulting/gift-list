import { wordsIn } from '../../public/linkname.js'

// Links look like /bluetooth-speakers/FLIP-7.html or /JBL+FLIP.html
// No picture or price: they aren't in the link, and JBL asked us to prove we're human, so we couldn't check.
export default {
  name: 'JBL',
  owns: host => /(^|\.)jbl\.com$/.test(host),
  title(parts) {
    const page = parts.at(-1) ?? ''
    return /\.html$/i.test(page) ? wordsIn(page, { codes: true }) : []
  },
}
