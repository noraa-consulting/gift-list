// Links look like /us/product/xiaomi-gaming-monitor-g27i/
// No picture or price: the picture's address isn't in the link, and we found no way for a web page to ask Xiaomi for either.
export default {
  name: 'Xiaomi',
  owns: host => /(^|\.)mi\.com$/.test(host),
}
