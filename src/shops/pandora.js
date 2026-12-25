import { wordsIn } from '../../public/linkname.js'

// Links look like uk.pandora.net/en/bracelets/charm-bracelets/pandora-moments-snake-chain-bracelet/590702HV_BRACE.html
// No picture or price: they aren’t in the link, and Pandora doesn’t let other sites read its pages.
export default {
  name: 'Pandora',
  owns: host => /^([a-z]{2}\.|www\.)?pandora\.net$/.test(host),
  title(parts) {
    return parts.at(-1)?.endsWith('.html') && parts.length > 2 ? wordsIn(parts.at(-2)) : []
  },
}
