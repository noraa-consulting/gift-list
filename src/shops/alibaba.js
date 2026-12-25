// Links look like /product-detail/High-Quality-Headphones-Wireless-Sport-Earbuds_1600189583413.html
// No picture or price: they aren't in the link, and we found no way for a web page to ask Alibaba for them.
export default {
  name: 'Alibaba',
  owns: host => /(^|\.)alibaba\.com$/.test(host),
}
