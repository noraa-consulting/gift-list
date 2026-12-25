// Links look like /shop/productdetails/317224/woolworths-dark-chocolate-block
// No picture or price: they aren’t in the link, and Woolworths doesn’t let other sites read its pages.
export default {
  name: 'Woolworths',
  owns: host => /(^|\.)woolworths\.com\.au$/.test(host),
}
