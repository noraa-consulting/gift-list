// Links look like /produits/4894223205375/Canape-fixe-3-places-DARIO-tissu-Gris-anthracite.html
// No picture or price: BUT turned our questions away, so we couldn't check.
export default {
  name: 'BUT',
  owns: host => /(^|\.)but\.fr$/.test(host),
}
