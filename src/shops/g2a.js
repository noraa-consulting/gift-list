// Links look like /the-game-of-life-steam-key-global-i10000050378002
export default {
  name: 'G2A',
  owns: host => /(^|\.)g2a\.com$/.test(host),
  // No picture or price: the link has neither, and G2A doesn't let other sites read its pages.
}
