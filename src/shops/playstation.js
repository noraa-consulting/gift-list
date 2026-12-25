import { wordsIn } from '../../public/linkname.js'

// Links look like /en-us/buy-accessories/dualsense-wireless-controller-white on direct.playstation.com, or /en-us/concept/10018989/ in the PS Store, which has no name
// No picture or price: they aren't in the link, and PlayStation's pages don't let other sites read them.
export default {
  name: 'PlayStation',
  owns: host => /^((www|direct|store)\.)?playstation\.com$/.test(host),
  title(parts) {
    return parts.some(p => p.startsWith('buy-')) ? wordsIn(parts.at(-1)) : []
  },
}
