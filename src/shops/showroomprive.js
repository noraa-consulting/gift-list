// Links look like /ficheproduitp.aspx?produit=22277021 or /market/catalog/productp.aspx?produit=m-1000019
// No name, picture or price: they aren’t in the link, and Showroomprivé answers other sites with a check for robots or an error.
export default {
  name: 'Showroomprivé',
  owns: host => /(^|\.)showroomprive\.com$/.test(host),
  title: () => [],
}
