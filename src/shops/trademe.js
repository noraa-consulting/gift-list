// Links look like /a/marketplace/toys-models/lego-building-toys/lego/star-wars/listing/4412345678: a category and a number.
// No name: the link has a category and a number, never a name, so there are no words to read.
// No picture or price: none of that is in the link.
export default {
  name: 'Trade Me',
  owns: host => /(^|\.)trademe\.co\.nz$/.test(host),
  title: () => [],
}
