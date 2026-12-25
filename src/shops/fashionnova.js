// Links look like /products/00-inferno-layered-mesh-jersey
// No picture or price: pictures are camera file names that aren't in the link, and Fashion Nova doesn't let other sites read its pages.
export default {
  name: 'Fashion Nova',
  owns: host => /(^|\.)fashionnova\.com$/.test(host),
}
