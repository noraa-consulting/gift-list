// Links look like /zapatillas-mujer-adidas-urbano-blanco-run-60s-40-2000409120710
// No picture or price: they aren't in the link, and Ripley doesn’t let other sites read its pages.
export default {
  name: 'Ripley',
  owns: host => /^((www|simple)\.)?ripley\.cl$/.test(host),
}
