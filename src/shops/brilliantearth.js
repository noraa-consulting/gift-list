import { wordsIn } from '../../public/linkname.js'

// Links look like /Twist-Pendant-Gold-BE406-9498597/
// No picture or price: they aren’t in the link, and Brilliant Earth turned our questions away, so we couldn’t check for another way.
export default {
  name: 'Brilliant Earth',
  owns: host => /(^|\.)brilliantearth\.com$/.test(host),
  title: parts => wordsIn((parts.at(-1) ?? '').replace(/-BE\w+(-\d+)?$/, '')), // the codes at the end
}
