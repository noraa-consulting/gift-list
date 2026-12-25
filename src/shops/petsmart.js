import { wordsIn } from '../../public/linkname.js'

// Links look like /reptile/food/reptile-food---live-crickets-30390.html
// No picture or price: the link's number isn't the one pictures are filed under, and PetSmart doesn't let other sites read its pages.
export default {
  name: 'PetSmart',
  owns: host => /(^|\.)petsmart\.com$/.test(host),
  // "brandtrade" was "brand™": the signs are spelled out in the link.
  title(parts) {
    const last = parts.at(-1) ?? ''
    return /-\d+\.html$/.test(last) ? wordsIn(last.replace(/and(trade|reg)(?=[-.])/g, '')) : []
  },
}
