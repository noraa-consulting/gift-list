// Links look like /p/d/3156751/balea-trockenshampoo-sweet-embrace
// No picture or price: they aren't in the link, and dm turned our question away when a web page's address came with it.
export default {
  name: 'dm',
  owns: host => /(^|\.)dm\.de$/.test(host),
}
