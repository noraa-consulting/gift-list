// Links look like /p/13-fishing-sync-baitcast-combo or /shop/en/bass-pro-shops-borealis-rod-and-reel-spinning-combo
// No picture or price: Cabela’s turned our questions away, so we couldn’t check.
export default {
  name: 'Cabela’s',
  owns: host => /(^|\.)cabelas\.com$/.test(host),
}
