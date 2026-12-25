// Links look like /product/303875563/, with only a number, so they have no name.
// No picture or price: they aren't in the link, and we found no way for a web page to ask Kaufland for them. See “Shops” in DESIGN.md.
export default {
  name: 'Kaufland',
  owns: host => /(^|\.)kaufland\.(de|at|cz|sk|pl|fr|it|es|nl)$/.test(host),
}
