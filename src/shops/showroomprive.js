// Links look like /ficheproduitp.aspx?produit=22277021 or /market/catalog/productp.aspx?produit=m-1000019
// No name, picture or price: the link has only a number, and we found no address that answers with just a product’s details.
export default {
  name: 'Showroomprivé',
  owns: host => /(^|\.)showroomprive\.com$/.test(host),
  title: () => [],
}
