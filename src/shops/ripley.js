// Links look like /zapatillas-mujer-adidas-urbano-blanco-run-60s-40-2000409120710
// No picture or price: they aren't in the link, and Ripley turned our question away, so we couldn't check for another way.
export default {
  name: 'Ripley',
  owns: host => /^((www|simple)\.)?ripley\.cl$/.test(host),
}
