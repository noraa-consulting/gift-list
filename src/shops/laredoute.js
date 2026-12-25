// Links look like /ppdp/prod-500807014.aspx, so there's no name in them.
// No picture or price: they aren't in the link, and we found no way for a web page to ask La Redoute for them. See “Shops” in DESIGN.md.
export default {
  name: 'La Redoute',
  owns: host => /(^|\.)laredoute\.(fr|com|co\.uk|be|ch|es|it|pt)$/.test(host),
}
