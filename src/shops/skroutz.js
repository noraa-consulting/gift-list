// Links look like /s/70399180/tatu-moyo-cheiropoiito-kremasto-gouri.html
// No picture or price: they aren’t in the link, and Skroutz turned our questions away, so we couldn’t check for another way.
export default {
  name: 'Skroutz',
  owns: host => /(^|\.)skroutz\.gr$/.test(host),
}
