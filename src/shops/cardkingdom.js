// Links look like /mtg/promotional/haliya-guided-by-light-prerelease-foil
// No picture or price: they aren't in the link, and Card Kingdom doesn't let other sites read its pages.
export default {
  name: 'Card Kingdom',
  owns: host => /(^|\.)cardkingdom\.com$/.test(host),
}
