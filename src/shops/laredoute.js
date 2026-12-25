// Links look like /ppdp/prod-500807014.aspx, so there's no name in them.
export default {
  name: 'La Redoute',
  owns: host => /(^|\.)laredoute\.(fr|com|co\.uk|be|ch|es|it|pt)$/.test(host),
}
