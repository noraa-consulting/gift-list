// Links look like /gaming-keyboards/apex-pro-gen-3?color=steel
// No picture or price: they aren't in the link, and SteelSeries doesn't let other sites read its pages.
export default {
  name: 'SteelSeries',
  owns: host => /^(www\.)?steelseries\.com$/.test(host),
}
