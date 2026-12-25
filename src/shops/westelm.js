// Links look like /products/mid-century-nightstand-grand-h2061/
// No picture or price: they aren’t in the link, and West Elm doesn’t let other sites read its pages.
export default {
  name: 'West Elm',
  owns: host => /(^|\.)westelm\.com$/.test(host),
}
