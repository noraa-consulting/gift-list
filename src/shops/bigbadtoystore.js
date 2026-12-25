// Links look like /product/wild-robot-carbotix-roz-action-figure-148223
// No picture or price: they aren't in the link, and we found no way for a web page to ask BigBadToyStore for them.
export default {
  name: 'BigBadToyStore',
  owns: host => /(^|\.)bigbadtoystore\.com$/.test(host),
}
