// Links look like /produkt/maxikleid-mit-spitze-seegras-958723/
// No picture or price: they aren't in the link, and bonprix doesn't let other sites read its pages.
export default {
  name: 'bonprix',
  owns: host => /(^|\.)bonprix\.de$/.test(host),
}
