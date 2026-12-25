// Links look like /en_us/beauty/products/sauvage-eau-de-parfum-Y0785220.html
// No picture or price: Dior turned our questions away, so we couldn’t check whether the link leads to either.
export default {
  name: 'Dior',
  owns: host => /(^|\.)dior\.com$/.test(host),
}
