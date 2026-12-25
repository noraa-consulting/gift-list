// Links look like /us/2-pack-of-poplin-boxers-c0p227421719.html
// No picture or price: they aren't in the link, and Bershka doesn’t let other sites read its pages.
export default {
  name: 'Bershka',
  owns: host => /(^|\.)bershka\.com$/.test(host),
}
