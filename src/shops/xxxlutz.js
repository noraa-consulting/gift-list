// Links look like /p/star-wars-christbaumkugel-set-multicolor-star-wars-006568018501
// No picture or price: they aren't in the link, and XXXLutz doesn't let other sites read its pages.
export default {
  name: 'XXXLutz',
  owns: host => /(^|\.)xxxlutz\.de$/.test(host),
}
