// Links look like /guitars/fender-cd-60s-dreadnought-acoustic-guitar/l26510000002000
// No picture or price: they aren’t in the link, and Musician's Friend doesn’t let other sites read its pages.
export default {
  name: "Musician's Friend",
  owns: host => /(^|\.)musiciansfriend\.com$/.test(host),
}
