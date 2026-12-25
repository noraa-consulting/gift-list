// Links look like /produkt/armlehnenstuhl-mesita-2er-set-webstoff-daina-beige-eiche-natur
// No picture or price: the picture's file name mostly isn't in the link, and home24 doesn’t let other sites read its pages.
export default {
  name: 'home24',
  owns: host => /(^|\.)home24\.de$/.test(host),
}
