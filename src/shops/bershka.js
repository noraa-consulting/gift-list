// Links look like /us/2-pack-of-poplin-boxers-c0p227421719.html
// No picture or price: they aren't in the link, and Bershka answered us with a robot check, so we couldn't look further.
export default {
  name: 'Bershka',
  owns: host => /(^|\.)bershka\.com$/.test(host),
}
