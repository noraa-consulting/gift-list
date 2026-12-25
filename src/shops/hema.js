// Links look like /wonen-slapen/badkamer/handdoeken/handdoeken---hotel-extra-zacht-zand-1000025973.html
// No picture or price: they aren't in the link, and HEMA turned our questions away, so we couldn't check.
export default {
  name: 'HEMA',
  owns: host => /(^|\.)hema\.(nl|com)$/.test(host),
}
