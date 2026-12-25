// Links look like /produto/1003729/fonte-msi-mag-a850gn-pcie5-850w
// No picture or price: the picture's address has more in it than the link does, and KaBuM! doesn’t let other sites read its pages.
export default {
  name: 'KaBuM!',
  owns: host => /(^|\.)kabum\.com\.br$/.test(host),
}
