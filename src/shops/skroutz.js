// Links look like /s/70399180/tatu-moyo-cheiropoiito-kremasto-gouri.html
// No picture or price: they aren’t in the link, and Skroutz doesn’t let other sites read its pages.
export default {
  name: 'Skroutz',
  owns: host => /(^|\.)skroutz\.gr$/.test(host),
}
