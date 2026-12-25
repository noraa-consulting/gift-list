// Links look like /products/mid-century-nightstand-grand-h2061/
// No picture or price: West Elm turned our questions away, so we couldn’t check.
export default {
  name: 'West Elm',
  owns: host => /(^|\.)westelm\.com$/.test(host),
}
