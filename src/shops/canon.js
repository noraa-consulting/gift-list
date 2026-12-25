// Links look like /shop/p/eos-r50-v-body
// No picture or price: they aren’t in the link, and Canon doesn’t let other sites read its pages.
export default {
  name: 'Canon',
  owns: host => /(^|\.)usa\.canon\.com$/.test(host),
}
