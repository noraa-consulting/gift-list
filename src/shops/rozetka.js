import { wordsIn } from '../../public/linkname.js'

// Links look like /ua/samsung-sm-a175fzkeeuc/p524958584/. The model number is part of the name, so it's kept.
// No picture or price: they aren't in the link, and Rozetka turned our questions away, so we couldn't check for another way.
export default {
  name: 'Rozetka',
  owns: host => /(^|\.)rozetka\.com\.ua$/.test(host),
  title(parts) {
    const at = parts.findIndex(p => /^p\d+$/.test(p))
    return at > 0 ? wordsIn(parts[at - 1], { codes: true }) : []
  },
}
