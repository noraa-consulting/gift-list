// Links look like /de/p/marc-opolo-loafer-aus-echtem-leder-modell-paula-34-beige-2131113
// No picture or price: they aren’t in the link, and Peek & Cloppenburg doesn’t let other sites read its pages.
export default {
  name: 'Peek & Cloppenburg',
  owns: host => /(^|\.)peek-cloppenburg\.de$/.test(host),
}
