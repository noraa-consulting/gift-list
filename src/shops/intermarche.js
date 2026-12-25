// Links look like /produit/tablette-de-chocolat-au-lait-entremets-noisette/3046920013833
// No picture or price: they aren’t in the link, and Intermarché answers other sites with a check for robots or an error.
export default {
  name: 'Intermarché',
  owns: host => /(^|\.)intermarche\.com$/.test(host),
}
