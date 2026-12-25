import { wordsIn } from '../../public/linkname.js'

// Links look like /pd/The-Eye-of-the-Bedlam-Bride-Audiobook/B0CDXWSS5D
// No picture or price: they aren't in the link, and Audible doesn't let other sites read its pages or its product list.
export default {
  name: 'Audible',
  owns: host => /(^|\.)audible\.com$/.test(host),
  title(parts) {
    const pd = parts.indexOf('pd')
    return pd >= 0 && parts[pd + 2] ? wordsIn(parts[pd + 1].replace(/-Audiobook$/, ''), { codes: true }) : []
  },
}
