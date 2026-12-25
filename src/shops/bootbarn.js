// Links look like /horse-power-mens-cognac-filet-of-fish-western-boots/2000236410.html
// No picture or price: they aren't in the link, and Boot Barn doesn’t let other sites read its pages.
export default {
  name: 'Boot Barn',
  owns: host => /(^|\.)bootbarn\.com$/.test(host),
}
