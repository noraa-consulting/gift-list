import { wordsIn } from '../../public/linkname.js'

// Links look like /product/DAYTON-Mounted-Fan-30-in-Blade-Dia-1RWB4, ending in Grainger's item number
// No picture or price: they aren't in the link, and Grainger answers other sites with a check for robots or an error.
export default {
  name: 'Grainger',
  owns: host => /(^|\.)grainger\.com$/.test(host),
  title(parts) {
    const product = parts.indexOf('product')
    const slug = product >= 0 ? parts[product + 1] ?? '' : ''
    return wordsIn(slug.replace(/(^|-)[A-Z0-9]{4,6}$/, ''))
  },
}
