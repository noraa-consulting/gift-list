// Links look like /en-us/tools-accessories/handheld-tools/basic-tool-set/2006695.html
// No picture or price: the link has only the product number, which doesn't lead to most pictures, and we found no way for a web page to ask Cricut.
export default {
  name: 'Cricut',
  owns: host => /(^|\.)cricut\.com$/.test(host),
}
