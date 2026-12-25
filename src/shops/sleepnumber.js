// Links look like /products/cooling-blanket
// No picture or price: they aren't in the link, and Sleep Number doesn't let other sites read its pages.
export default {
  name: 'Sleep Number',
  owns: host => /(^|\.)sleepnumber\.com$/.test(host),
}
