import { wordsIn } from '../../public/linkname.js'

// Links look like /ip/members-mark-hard-salami-sliced/13887868162, or /p/members-mark-multi-purpose-solution/prod23330143
// No picture or price: they aren't in the link, and Sam's Club turned our questions away, so we couldn't check.
export default {
  name: 'Sam’s Club',
  owns: host => /(^|\.)samsclub\.com$/.test(host),
  title(parts) {
    return (parts[0] === 'ip' || parts[0] === 'p') && parts[2] ? wordsIn(parts[1], { codes: true }) : []
  },
}
