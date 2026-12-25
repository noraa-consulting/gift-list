// Links look like /departments/tarmac-kiln-dried-paving-sand-large-bag-5m-/535484_BQ.prd
// No picture or price: they aren't in the link, and B&Q doesn't let other sites read its pages.
export default {
  name: 'B&Q',
  owns: host => /(^|\.)diy\.com$/.test(host),
}
