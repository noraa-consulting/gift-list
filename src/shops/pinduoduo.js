// Links carry only the product's number, such as /goods.html?goods_id=2574921541, so there's no name to read.
// No picture or price: they aren't in the link, and we found no way for a web page to ask Pinduoduo for them. See “Shops” in DESIGN.md.
export default {
  name: 'Pinduoduo',
  owns: host => /(^|\.)(pinduoduo|yangkeduo)\.com$/.test(host),
}
