// Links look like /shop/us/p/long-sleeve-thermal-logo-graphic-tee-64229388
// No picture or price: the picture's name isn't in the link, and Hollister only lets its own pages read what it sends.
export default {
  name: 'Hollister',
  owns: host => /(^|\.)hollisterco\.com$/.test(host),
}
