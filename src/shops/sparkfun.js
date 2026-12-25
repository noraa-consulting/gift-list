// Links look like /rockblock-9603n-iridium-satcomm-module.html
// No picture or price: they aren’t in the link, and SparkFun doesn’t let other sites read its pages or ask about products.
export default {
  name: 'SparkFun',
  owns: host => /(^|\.)sparkfun\.com$/.test(host),
}
