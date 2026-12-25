// Links look like https://groceries.morrisons.com/products/charles-montaine-champagne-75cl/116306634
// No picture or price: they aren’t in the link, and Morrisons doesn’t let other sites read its pages.
export default {
  name: 'Morrisons',
  owns: host => /^((www|groceries)\.)?morrisons\.com$/.test(host),
}
