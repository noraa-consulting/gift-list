// Links look like /shop-name/item-code/, with the shop's own code for the item, so there's never a name in them.
// Rakuten's other sites, such as travel, and Rakuten.com, for cash back, aren't this shop.
// No picture or price: they aren't in the link, and we found no way for a web page to ask Rakuten Ichiba for them. See “Shops” in DESIGN.md.
export default {
  name: 'Rakuten Ichiba',
  owns: host => /(^|\.)item\.rakuten\.co\.jp$/.test(host),
  title: () => [],
}
