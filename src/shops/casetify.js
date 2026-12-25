// Links look like /product/zebra-brown-case/iphone-17-pro-max, which the general rules read well.
// No picture or price: pictures are filed under codes that aren't in the link, and we found no price in the pages other sites may read.
export default {
  name: 'CASETiFY',
  owns: host => /(^|\.)casetify\.com$/.test(host),
}
