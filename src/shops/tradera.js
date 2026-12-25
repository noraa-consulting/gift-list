// Links look like /item/340801/722170634/lego-star-wars-darth-vader-klocka. Pictures and prices aren’t in the link.
export default {
  name: 'Tradera',
  owns: host => /(^|\.)tradera\.com$/.test(host),
}
