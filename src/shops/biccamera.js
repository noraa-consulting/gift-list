// Links look like /bc/item/12959479/
// No name, picture or price: the link has only a number, and Bic Camera doesn’t let other sites read its pages.
export default {
  name: 'Bic Camera',
  owns: host => /(^|\.)biccamera\.com$/.test(host),
}
