// Links look like /guitars/fender-cd-60s-dreadnought-acoustic-guitar/l26510000002000
// No picture or price: Musician's Friend turned our questions away, so we couldn't check for them.
export default {
  name: "Musician's Friend",
  owns: host => /(^|\.)musiciansfriend\.com$/.test(host),
}
