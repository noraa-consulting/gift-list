// Links look like /bc/item/12959479/
// No name, picture or price: the link has only a number, and Bic Camera cut off our questions, so we couldn’t check for another way.
export default {
  name: 'Bic Camera',
  owns: host => /(^|\.)biccamera\.com$/.test(host),
}
