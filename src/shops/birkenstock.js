import { wordsIn } from '../../public/linkname.js'

// Links look like /us/arizona-birko-flor/arizona-core-birkoflor-0-eva-u_1.html. The folder before the last part is the name.
// No picture or price: the picture is filed under a number that isn't in the link, and Birkenstock doesn't let other sites read its pages.
export default {
  name: 'Birkenstock',
  owns: host => /(^|\.)birkenstock\.com$/.test(host),
  title(parts) {
    return /_\d+\.html$/.test(parts.at(-1) ?? '') && parts.length > 2 ? wordsIn(parts.at(-2)) : []
  },
}
