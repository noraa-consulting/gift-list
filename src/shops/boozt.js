// Links look like /at/de-at/beckmann-of-norway/city-light-20l-pink_28477918/222489752
// No picture or price: they aren’t in the link, and Boozt doesn’t let other sites read its pages.
export default {
  name: 'Boozt',
  owns: host => /(^|\.)boozt\.com$/.test(host),
}
