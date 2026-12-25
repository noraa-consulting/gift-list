// Links look like /fp/83204233/3-mascarillas-ffp2-vitalvida in Spain, or /produits/perceuse-visseuse-…-93852624.html in France
// No picture or price: they aren't in the link, and Leroy Merlin doesn’t let other sites read its pages.
export default {
  name: 'Leroy Merlin',
  owns: host => /(^|\.)leroymerlin\.(es|fr|it|pl|ru|com\.br)$/.test(host),
}
