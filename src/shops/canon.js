// Links look like /shop/p/eos-r50-v-body
// No picture or price: Canon turned our questions away, so we couldn't check for them.
export default {
  name: 'Canon',
  owns: host => /(^|\.)usa\.canon\.com$/.test(host),
}
