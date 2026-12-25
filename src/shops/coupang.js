// Links carry only the product's numbers, such as /vp/products/6742806778?itemId=15746690252.
// No name: the link has only numbers, so there are no words to read.
// No picture or price: they aren't in the link, and we found no way for a web page to ask Coupang for them. See “Shops” in DESIGN.md.
export default {
  name: 'Coupang',
  owns: host => /(^|\.)coupang\.com$/.test(host),
}
