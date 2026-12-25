// Links look like /en/regular-fit-polo/78J1279.html, which the general rules read well.
// No picture or price: they aren't in the link, and Tommy Hilfiger turned our questions away, so we couldn't check.
export default {
  name: 'Tommy Hilfiger',
  owns: host => /^((www|usa|uk)\.)?tommy\.com$/.test(host),
}
