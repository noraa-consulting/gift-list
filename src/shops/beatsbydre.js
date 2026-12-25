import { wordsIn } from '../../public/linkname.js'

// Links look like /earbuds/powerbeats-pro-2 or /headphones/studio-pro-wireless
// No picture or price: they aren't in the link, and Beats doesn't let other sites read its pages.
export default {
  name: 'Beats',
  owns: host => /(^|\.)beatsbydre\.com$/.test(host),
  title(parts) { // names can be as short as "beats 360"
    const at = parts.findIndex(p => /^(headphones|earbuds|speakers|products)$/.test(p))
    return at >= 0 ? wordsIn(parts[at + 1] ?? '', { codes: true }) : []
  },
}
