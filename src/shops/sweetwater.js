import { wordsIn } from '../../public/linkname.js'

// Links look like /store/detail/StratP2RBG--fender-player-ii-stratocaster-electric-guitar: the shop’s code, two dashes, then the name.
// No picture or price: they aren’t in the link, and Sweetwater doesn’t let other sites read its pages.
export default {
  name: 'Sweetwater',
  owns: host => /(^|\.)sweetwater\.com$/.test(host),
  title: parts => parts[1] === 'detail' ? wordsIn(parts[2]?.split('--')[1] ?? '', { codes: true }) : [],
}
