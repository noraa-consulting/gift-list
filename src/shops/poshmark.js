// Links look like /listing/Coach-bag-5d902c4c2eb33f82152accbb. The general rules get the name right.
// No picture or price: they aren't in the link, and we found no way for a web page to ask Poshmark for them. See “Shops” in DESIGN.md.
export default {
  name: 'Poshmark',
  owns: host => /(^|\.)poshmark\.(com|ca)$/.test(host),
}
