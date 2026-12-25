import { wordsIn } from '../../public/linkname.js'

// Links look like /dewalt-cordless-brushless-hammer-drill-dcd806b/i/G416146733/
// No picture or price: they aren’t in the link, and Zoro answers other sites with a check for robots or an error.
export default {
  name: 'Zoro',
  owns: host => /(^|\.)zoro\.com$/.test(host),
  title(parts) {
    const i = parts.indexOf('i')
    return i > 0 ? wordsIn(parts[i - 1]) : []
  },
}
