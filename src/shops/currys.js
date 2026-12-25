// Links look like /products/hp-envy-6132-allinone-inkjet-wireless-printer-10305665.html, which the general rules read well.
// No picture or price: Currys turned our questions away, so we couldn't check for a way to get them.
export default {
  name: 'Currys',
  owns: host => /(^|\.)currys\.co\.uk$/.test(host),
}
