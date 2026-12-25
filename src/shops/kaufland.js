// Links look like /product/303875563/, with only a number, so they have no name.
export default {
  name: 'Kaufland',
  owns: host => /(^|\.)kaufland\.(de|at|cz|sk|pl|fr|it|es|nl)$/.test(host),
}
