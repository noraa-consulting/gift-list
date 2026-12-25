// Links look like /product/original-prusa-mk4s-3d-printer/
// No picture or price: they aren't in the link, and Prusa doesn't let other sites read its pages.
export default {
  name: 'Prusa',
  owns: host => /(^|\.)prusa3d\.com$/.test(host),
}
