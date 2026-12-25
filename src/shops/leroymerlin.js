// Links look like /fp/83204233/3-mascarillas-ffp2-vitalvida in Spain, or /produits/perceuse-visseuse-…-93852624.html in France
// No picture or price: they aren't in the link, and Leroy Merlin turned our questions away, so we couldn't check for another way.
export default {
  name: 'Leroy Merlin',
  owns: host => /(^|\.)leroymerlin\.(es|fr|it|pl|ru|com\.br)$/.test(host),
}
