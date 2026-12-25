// Links look like /pd/publix-macaroni-and-cheese-dinner/RIO-PCI-100485
// No picture or price: they aren’t in the link, and Publix doesn’t let other sites read its pages.
export default {
  name: 'Publix',
  owns: host => /(^|\.)publix\.com$/.test(host),
}
