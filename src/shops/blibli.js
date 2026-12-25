// Links look like /p/sony-wh-ch520-wireless-headphone/is--SOS-60035-00724-00001
// No picture or price: they aren't in the link, and we found no way for a web page to ask Blibli for them. See “Shops” in DESIGN.md.
export default {
  name: 'Blibli',
  owns: host => /(^|\.)blibli\.com$/.test(host),
}
