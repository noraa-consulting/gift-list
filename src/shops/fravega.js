// Links look like /p/tv-smart-tcl-43-pulg-s5-4k-uhd-led-google-tv-43s551g-23234040/
// No picture or price: they aren’t in the link or in the page as sent, and we found no way for a web page to ask Frávega for them.
export default {
  name: 'Frávega',
  owns: host => /(^|\.)fravega\.com$/.test(host),
}
