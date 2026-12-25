// Links look like /product/goldstar-black-running-shoes/683142771954.
// No picture or price: the link has neither, and we found no way for a web page to ask Snapdeal for them.
export default {
  name: 'Snapdeal',
  owns: host => /(^|\.)snapdeal\.com$/.test(host),
}
