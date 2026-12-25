// Links look like /p/ and then the name and a number, such as ..._p10829451.html
// No picture or price: they aren't in the link, and LightInTheBox turned our questions away, so we couldn't check.
export default {
  name: 'LightInTheBox',
  owns: host => /(^|\.)lightinthebox\.com$/.test(host),
}
