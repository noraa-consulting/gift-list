// Links look like /FR/fr/p/vase-en-dolomite-noire-h12-222158.htm
// No picture or price: they aren't in the link, and Maisons du Monde turned our questions away, so we couldn't check for another way.
export default {
  name: 'Maisons du Monde',
  owns: host => /(^|\.)maisonsdumonde\.com$/.test(host),
}
