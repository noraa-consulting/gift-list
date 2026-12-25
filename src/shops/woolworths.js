// Links look like /shop/productdetails/317224/woolworths-dark-chocolate-block
// No picture or price: Woolworths turned our questions away, so we couldn't check for them.
export default {
  name: 'Woolworths',
  owns: host => /(^|\.)woolworths\.com\.au$/.test(host),
}
