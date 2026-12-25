// Links look like /product/716791/lenovo-pro-9n-oled-153-laptop-computer-thunder-grey, which the general rules read well.
// No picture or price: the picture's address has a number that isn't in the link, and we found no way for a web page to ask Micro Center for them.
export default {
  name: 'Micro Center',
  owns: host => /(^|\.)microcenter\.com$/.test(host),
}
