// Links look like /produits/4894223205375/Canape-fixe-3-places-DARIO-tissu-Gris-anthracite.html
// No picture or price: they aren’t in the link, and BUT doesn’t let other sites read its pages.
export default {
  name: 'BUT',
  owns: host => /(^|\.)but\.fr$/.test(host),
}
