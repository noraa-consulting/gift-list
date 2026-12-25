// Links look like /philadelphia-eagles/mens-philadelphia-eagles-jalen-hurts-nike-midnight-green-game-jersey/t-36717115+p-2509450119723+z-9-1250409836
// No picture or price: they aren't in the link, and NFL Shop answers other sites with a check for robots or an error.
export default {
  name: 'NFL Shop',
  owns: host => /(^|\.)nflshop\.com$/.test(host),
}
