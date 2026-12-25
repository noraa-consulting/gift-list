// Links look like /p/13-fishing-sync-baitcast-combo or /shop/en/bass-pro-shops-borealis-rod-and-reel-spinning-combo
// No picture or price: they aren’t in the link, and Cabela’s answers other sites with a check for robots or an error.
export default {
  name: 'Cabela’s',
  owns: host => /(^|\.)cabelas\.com$/.test(host),
}
