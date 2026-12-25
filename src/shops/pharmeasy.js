// Links look like /health-care/products/vaseline-original-pure-skin-jelly--100-ml-529834
// No picture or price: they aren't in the link, and PharmEasy doesn't let other sites read its pages.
export default {
  name: 'PharmEasy',
  owns: host => /(^|\.)pharmeasy\.in$/.test(host),
}
