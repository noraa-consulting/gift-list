import { wordsIn } from '../../public/linkname.js'

// Links look like /en-us/products/cloudtilt-hi-loewe-m-3mg1083/mens/black-oatmeal-olive-shoes-3MG10835483
// No picture or price: they aren't in the link, and On doesn't let other sites read its pages.
export default {
  name: 'On',
  owns: host => /(^|\.)on\.com$/.test(host),
  title(parts) {
    // The name, without the style's code and the m or w before it
    const i = parts.indexOf('products'), slug = i < 0 ? '' : parts[i + 1]?.replace(/-\d[a-z]{2}\d{4}$/i, '').replace(/-[mw]$/, '')
    return slug ? wordsIn(slug, { codes: true }) : []
  },
}
