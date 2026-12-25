// Links look like /wonen-slapen/badkamer/handdoeken/handdoeken---hotel-extra-zacht-zand-1000025973.html
// No picture or price: they aren't in the link, and HEMA doesn’t let other sites read its pages.
export default {
  name: 'HEMA',
  owns: host => /(^|\.)hema\.(nl|com)$/.test(host),
}
