// Links look like /p/d/3156751/balea-trockenshampoo-sweet-embrace
// No picture or price: they aren't in the link, and dm doesn’t let other sites read its pages.
export default {
  name: 'dm',
  owns: host => /(^|\.)dm\.de$/.test(host),
}
