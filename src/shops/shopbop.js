import { wordsIn } from '../../public/linkname.js'

// Links look like /padded-jumbo-shirtdress-r13/vp/v=1/1526022079.htm
// No picture or price: pictures are filed under a code that isn't in the link, and Shopbop doesn't let other sites read its pages.
export default {
  name: 'Shopbop',
  owns: host => /(^|\.)shopbop\.com$/.test(host),
  title: parts => wordsIn(parts[parts.indexOf('vp') - 1] ?? ''),
}
