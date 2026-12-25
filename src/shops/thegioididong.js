// Links look like /dtdd/iphone-17-512gb
// No picture or price: they aren't in the link, and Thế Giới Di Động doesn’t answer other sites.
export default {
  name: 'Thế Giới Di Động',
  owns: host => /(^|\.)thegioididong\.com$/.test(host),
}
