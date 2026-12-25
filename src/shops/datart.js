// Links look like /pakovy-kavovar-de-longhi-ec-9865-m
// No picture or price: they aren't in the link, and Datart didn't answer us, so we couldn't check for another way.
export default {
  name: 'Datart',
  owns: host => /(^|\.)datart\.cz$/.test(host),
}
