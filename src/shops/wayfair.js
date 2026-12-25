import { wordsIn } from '../../public/linkname.js'

// Links look like /lighting/pdp/port-68-cairo-16-table-lamp-pvb1432.html, ending in Wayfair's own code
// No picture or price: they aren't in the link, and we found no way for a web page to ask Wayfair for them. See “Shops” in DESIGN.md.
export default {
  name: 'Wayfair',
  owns: host => /(^|\.)wayfair\.(com|ca|co\.uk|ie)$/.test(host),
  title(parts) {
    const name = parts[parts.indexOf('pdp') + 1] ?? '', code = /(^|-)[a-z]+\d+\.html$/i
    return code.test(name) ? wordsIn(name.replace(code, ''), { codes: true }) : []
  },
}
