// Links look like /pd/publix-macaroni-and-cheese-dinner/RIO-PCI-100485
// No picture or price: they aren’t in the link, and Publix met us with a robot check, so we couldn’t check further.
export default {
  name: 'Publix',
  owns: host => /(^|\.)publix\.com$/.test(host),
}
