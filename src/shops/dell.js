import { wordsIn } from '../../public/linkname.js'

// Links look like /en-us/shop/dell-mobile-pro-wireless-mouse-ms5120w/apd/570-abgw/pc-accessories, or /en-us/shop/laptop-computers/spd/xps13dx13260
// No picture or price: they aren't in the link, and we found no way for a web page to ask Dell for them.
export default {
  name: 'Dell',
  owns: host => /(^|\.)dell\.com$/.test(host),
  title(parts) {
    // The name is just before "apd", or just after "spd" when that's more than a code
    const apd = parts.indexOf('apd'), spd = parts.indexOf('spd')
    const part = apd > 0 ? parts[apd - 1] : spd >= 0 && parts[spd + 1]?.includes('-') ? parts[spd + 1] : ''
    return wordsIn(part, { codes: true })
  },
}
