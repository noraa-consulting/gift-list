// Links look like /noi-chien-philips-hd9745-hang-chinh-hang-p51563777.html
// No picture or price: they aren’t in the link, and Tiki doesn’t let other sites read its pages.
export default {
  name: 'Tiki',
  owns: host => /(^|\.)tiki\.vn$/.test(host),
}
