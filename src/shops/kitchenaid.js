import { wordsIn } from '../../public/linkname.js'

// Links look like /…/p.grain-and-rice-cooker.KGC3155BM.html
// No picture or price: the picture's address has a folder that isn't in the link, and KitchenAid doesn’t let other sites read its pages.
export default {
  name: 'KitchenAid',
  owns: host => /(^|\.)kitchenaid\.com$/.test(host),
  // The name is between "p." and the model number.
  title(parts) {
    const name = parts.at(-1)?.match(/^p\.(.+)\.\w+\.html$/)?.[1]
    return name ? wordsIn(name) : []
  },
}
