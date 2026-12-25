// Links look like us.store.bambulab.com/products/a1-mini
// No picture or price: they aren't in the link, and we found no way for a web page to ask Bambu Lab for them.
export default {
  name: 'Bambu Lab',
  owns: host => /^((([a-z]{2,4}\.)?store|www)\.)?bambulab\.com$/.test(host),
}
