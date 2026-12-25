// Links look like /en/regular-fit-polo/78J1279.html, which the general rules read well.
// No picture or price: they aren't in the link, and Tommy Hilfiger doesn’t let other sites read its pages.
export default {
  name: 'Tommy Hilfiger',
  owns: host => /^((www|usa|uk)\.)?tommy\.com$/.test(host),
}
