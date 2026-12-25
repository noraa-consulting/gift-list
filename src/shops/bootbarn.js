// Links look like /horse-power-mens-cognac-filet-of-fish-western-boots/2000236410.html
// No picture or price: they aren't in the link, and Boot Barn answered us with a robot check, so we couldn't look further.
export default {
  name: 'Boot Barn',
  owns: host => /(^|\.)bootbarn\.com$/.test(host),
}
