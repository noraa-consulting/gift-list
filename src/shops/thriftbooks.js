import { wordsIn } from '../../public/linkname.js'

// Links look like /w/this-vast-enterprise-a-new-history-of-lewis--clark/55880236/, sometimes with _author after the title
// No picture or price: they aren’t in the link, and ThriftBooks doesn’t let other sites read its pages.
export default {
  name: 'ThriftBooks',
  owns: host => /(^|\.)thriftbooks\.com$/.test(host),
  title(parts) {
    return parts[0] === 'w' && parts[1] ? wordsIn(parts[1].split('_')[0], { codes: true }) : [] // the author comes after the "_"
  },
}
