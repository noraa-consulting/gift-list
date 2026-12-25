import { wordsIn } from '../../public/linkname.js'

// Links look like /leather-flatform-mules/p/clp22606196
// No picture or price: they aren't in the link, and we found no way for a web page to ask Marks & Spencer for them.
export default {
  name: 'Marks & Spencer',
  owns: host => /(^|\.)marksandspencer\.com$/.test(host),
  title(parts) {
    const p = parts.lastIndexOf('p')
    return p > 0 ? wordsIn(parts[p - 1]) : []
  },
}
