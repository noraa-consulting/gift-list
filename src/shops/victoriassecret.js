import { wordsIn } from '../../public/linkname.js'

// Links look like /us/vs/beauty-catalog/5000011381/-/a/generic-11286321-choice-7598/bombshell-desire-eau-de-parfum-1.7-oz-white__ivory
// No picture or price: they aren’t in the link, and Victoria’s Secret doesn’t let other sites read its pages.
export default {
  name: 'Victoria’s Secret',
  owns: host => /(^|\.)victoriassecret\.com$/.test(host),
  title(parts) {
    return parts.at(-2)?.includes('-choice-') ? wordsIn(parts.at(-1), { codes: true }) : []
  },
}
