// Links look like /noi-chien-philips-hd9745-hang-chinh-hang-p51563777.html
// No pictures or prices: Tiki doesn’t let other sites read its answers, and gives each picture a random name.
export default {
  name: 'Tiki',
  owns: host => /(^|\.)tiki\.vn$/.test(host),
}
