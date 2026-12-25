// Links look like /pakovy-kavovar-de-longhi-ec-9865-m
// No picture or price: they aren't in the link, and Datart doesn’t answer other sites.
export default {
  name: 'Datart',
  owns: host => /(^|\.)datart\.cz$/.test(host),
}
