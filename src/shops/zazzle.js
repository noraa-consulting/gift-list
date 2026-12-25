// Links look like /make_it_yours_custom_photo_glass_ornament-256932595919912109
// No picture or price: pictures are filed under a design number that isn’t in the link, and we found no way for a web page to ask Zazzle.
export default {
  name: 'Zazzle',
  owns: host => /(^|\.)zazzle\.com$/.test(host),
}
