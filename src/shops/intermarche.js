// Links look like /produit/tablette-de-chocolat-au-lait-entremets-noisette/3046920013833
// No picture or price: Intermarché turned our questions away, so we couldn’t check whether the link leads to either.
export default {
  name: 'Intermarché',
  owns: host => /(^|\.)intermarche\.com$/.test(host),
}
