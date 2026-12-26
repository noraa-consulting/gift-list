import { wordsIn } from '../../public/linkname.js'

// Links look like /product/72-11311-101/pokemon-pokopia-ditto-color-cap-plush-key-chain, with a country such as /en-ca before it outside the US.
// No picture or price: pictures are filed under numbers that aren’t in the link, and Pokémon Center doesn’t let other sites read its pages.
export default {
  name: 'Pokémon Center',
  owns: host => /(^|\.)pokemoncenter\.com$/.test(host),
  title(parts) {
    const p = parts.indexOf('product')
    return p >= 0 ? wordsIn(parts[p + 2] ?? '') : []
  },
}
