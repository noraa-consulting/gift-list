// Links look like /product/303875563/.
// No name: the link has only a number, so there are no words to read.
// No picture or price: they aren't in the link, and we found no way for a web page to ask Kaufland for them. See “Shops” in DESIGN.md.
export default {
  name: 'Kaufland',
  owns: host => /(^|\.)kaufland\.(de|at|cz|sk|pl|fr|it|es|nl)$/.test(host),
}
