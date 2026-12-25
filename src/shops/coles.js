// Links look like /product/cadbury-dairy-milk-chocolate-block-180g-2351709
// No picture or price: they aren’t in the link, and Coles doesn’t let other sites read its pages.
export default {
  name: 'Coles',
  owns: host => /(^|\.)coles\.com\.au$/.test(host),
}
