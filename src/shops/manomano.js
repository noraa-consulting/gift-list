// Links look like /p/taladro-inalambrico-bosch-easydrill-1200-75280561
// No picture or price: they aren't in the link, and we found no way for a web page to ask ManoMano for them. See “Shops” in DESIGN.md.
export default {
  name: 'ManoMano',
  owns: host => /(^|\.)manomano\.(fr|co\.uk|de|es|it)$/.test(host),
}
