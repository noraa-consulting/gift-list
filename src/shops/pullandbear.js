// Links look like /us/stwd-black-hoodie-l03500523
// No picture or price: they aren't in the link, and Pull&Bear doesn’t let other sites read its pages.
export default {
  name: 'Pull&Bear',
  owns: host => /(^|\.)pullandbear\.com$/.test(host),
}
