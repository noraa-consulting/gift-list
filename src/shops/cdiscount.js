// Links look like /electromenager/aspirateurs-nettoyeurs/aspirateur-main-sans/f-1101405-aacgn17473.html
// No picture or price: they aren't in the link, and we found no way for a web page to ask Cdiscount for them. See “Shops” in DESIGN.md.
export default {
  name: 'Cdiscount',
  owns: host => /(^|\.)cdiscount\.com$/.test(host),
}
