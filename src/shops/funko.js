// Links look like /pop-paul-atreides-dune-part-three/95952.html
// No picture or price: they aren't in the link, and Funko turned our questions away, so we couldn't check.
export default {
  name: 'Funko',
  owns: host => /(^|\.)funko\.com$/.test(host),
}
