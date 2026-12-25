// Links look like /a/marketplace/toys-models/lego-building-toys/lego/star-wars/listing/4412345678: a category and a number, never a name.
// No pictures or prices either: none of that is in the link.
export default {
  name: 'Trade Me',
  owns: host => /(^|\.)trademe\.co\.nz$/.test(host),
  title: () => [],
}
