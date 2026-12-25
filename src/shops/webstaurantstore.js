// Links look like /davids-cookies-chocolate-chip-muffin-6-oz-case/876DAV84002.html
// No picture or price: they aren’t in the link, and WebstaurantStore doesn’t let other sites read its pages.
export default {
  name: 'WebstaurantStore',
  owns: host => /(^|\.)webstaurantstore\.com$/.test(host),
}
