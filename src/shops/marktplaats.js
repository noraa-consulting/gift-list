// Links look like /v/fietsen-en-brommers/fietsen-dames-damesfietsen/m1611662942-gazelle-damesfiets
// No picture or price: they aren't in the link, and we found no way for a web page to ask Marktplaats for them. See “Shops” in DESIGN.md.
export default {
  name: 'Marktplaats',
  owns: host => /(^|\.)marktplaats\.nl$/.test(host),
}
