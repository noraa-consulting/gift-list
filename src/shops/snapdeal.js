// Links look like /product/goldstar-black-running-shoes/683142771954. Pictures and prices aren’t in the link.
export default {
  name: 'Snapdeal',
  owns: host => /(^|\.)snapdeal\.com$/.test(host),
}
