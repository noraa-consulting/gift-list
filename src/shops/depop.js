import { wordsIn } from '../../public/linkname.js'

// Links look like /products/simplyretro-vintage-nike-sweatshirt-vintage-y2k-10ac/
export default {
  name: 'Depop',
  owns: host => /(^|\.)depop\.com$/.test(host),
  title(parts) {
    const name = parts[0] === 'products' ? parts[1] ?? '' : ''
    return wordsIn(name.replace(/^[^-]+-?/, '').replace(/(^|-)[0-9a-f]{4}$/, ''), { codes: true }) // without the seller's name and the code at the end
  },
  // No pictures or prices: the link has neither, and Depop doesn't let other sites read its pages.
}
