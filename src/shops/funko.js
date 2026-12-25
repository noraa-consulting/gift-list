// Links look like /pop-paul-atreides-dune-part-three/95952.html
// No picture or price: they aren't in the link, and Funko doesn’t let other sites read its pages.
export default {
  name: 'Funko',
  owns: host => /(^|\.)funko\.com$/.test(host),
}
