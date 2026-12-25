// Links look like /us/en/p/billy-bookcase-black-oak-effect-00477337/
// No picture or price: the picture’s address has other numbers than the link, and what IKEA says about a product isn’t open to other sites.
export default {
  name: 'IKEA',
  owns: host => /(^|\.)ikea\.(com|fr)$/.test(host),
}
