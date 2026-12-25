import { wordsIn } from '../../public/linkname.js'

// Links look like /product/adanis-gym-cable-machine-set_p-1184ac17-d608-4ada-8d00-8b04526e3299
// No picture or price: they aren't in the link, and Debenhams doesn't let other sites read its pages.
export default {
  name: 'Debenhams',
  owns: host => /(^|\.)debenhams\.com$/.test(host),
  title(parts) {
    const at = parts.indexOf('product')
    return at >= 0 && parts[at + 1] ? wordsIn(parts[at + 1].split('_p-')[0], { codes: true }) : []
  },
}
