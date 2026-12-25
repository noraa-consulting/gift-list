// Links look like /p/taladro-inalambrico-bosch-easydrill-1200-75280561
export default {
  name: 'ManoMano',
  owns: host => /(^|\.)manomano\.(fr|co\.uk|de|es|it)$/.test(host),
}
