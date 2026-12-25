// Links look like /products/hp-envy-6132-allinone-inkjet-wireless-printer-10305665.html, which the general rules read well.
// No picture or price: they aren’t in the link, and Currys doesn’t let other sites read its pages.
export default {
  name: 'Currys',
  owns: host => /(^|\.)currys\.co\.uk$/.test(host),
}
