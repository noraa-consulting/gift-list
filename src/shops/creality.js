// Links look like store.creality.com/products/k3-multi-material-multicolor-3d-printer
// No picture or price: they aren’t in the link, and Creality doesn’t let other sites read its pages.
export default {
  name: 'Creality',
  owns: host => /^((www|store)\.)?creality\.com$/.test(host),
}
