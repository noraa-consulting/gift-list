import { wordsIn } from '../../public/linkname.js'

// Links look like /p/childrens-clothing/girls-check-tiered-dress-7-15-yrs/17868490/
// No picture or price: the picture’s address has an extra number that isn’t in the link, and we found no way for a web page to ask Matalan.
export default {
  name: 'Matalan',
  owns: host => /(^|\.)matalan\.co\.uk$/.test(host),
  title(parts) {
    const p = parts.indexOf('p')
    return p >= 0 && parts[p + 3] ? wordsIn(parts[p + 2]) : []
  },
}
