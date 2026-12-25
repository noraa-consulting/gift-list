// Links look like https://us.msi.com/Graphics-Card/GeForce-RTX-5070-12G-DOCTOR-DOOM-EDITION-OC
// No picture or price: they aren’t in the link, and MSI doesn’t let other sites read its pages.
export default {
  name: 'MSI',
  owns: host => /^([a-z]{2}\.|www\.)?msi\.com$/.test(host),
}
