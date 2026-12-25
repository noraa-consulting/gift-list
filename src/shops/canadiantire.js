// Links look like /en/pdp/type-a-upright-broom-1426801p.html
// No picture or price: they aren't in the link, and Canadian Tire turned our question away, so we couldn't check for another way.
export default {
  name: 'Canadian Tire',
  owns: host => /(^|\.)canadiantire\.ca$/.test(host),
}
