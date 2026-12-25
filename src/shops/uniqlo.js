// Links look like /us/en/products/E424873-000/00, or older ones such as /us/en/u-crew-neck-long-sleeve-t-shirt-429158.html. The newer ones have no name.
// No picture or price: they aren't in the link, and Uniqlo turned our questions away, so we couldn't check for another way.
export default {
  name: 'Uniqlo',
  owns: host => /(^|\.)uniqlo\.com$/.test(host),
}
