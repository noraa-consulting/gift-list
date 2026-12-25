import { wordsIn } from '../../public/linkname.js'

// Links look like /de/marken/bialetti/3-tlg-milchaufschaeumer-set/1003234563/p/
// No picture or price: they aren't in the link, and Breuninger doesn't let other sites read its pages.
export default {
  name: 'Breuninger',
  owns: host => /(^|\.)breuninger\.com$/.test(host),
  // The brand and then the product, before the number.
  title(parts) {
    return parts.at(-1) === 'p' && parts.length >= 4 ? wordsIn(`${parts.at(-4)} ${parts.at(-3)}`, { codes: true }) : []
  },
}
