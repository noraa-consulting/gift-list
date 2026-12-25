// Links look like /product/cadbury-dairy-milk-chocolate-block-180g-2351709
// No picture or price: Coles turned our questions away, so we couldn’t check whether the link leads to either.
export default {
  name: 'Coles',
  owns: host => /(^|\.)coles\.com\.au$/.test(host),
}
