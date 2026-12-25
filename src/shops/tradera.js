// Links look like /item/340801/722170634/lego-star-wars-darth-vader-klocka.
// No picture or price: the link has neither, and we found no way for a web page to ask Tradera for them.
export default {
  name: 'Tradera',
  owns: host => /(^|\.)tradera\.com$/.test(host),
}
