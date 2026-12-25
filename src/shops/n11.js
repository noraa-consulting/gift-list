// Links look like urun.n11.com/bluetooth-kulaklik/kablosuz-kulakici-kulaklik-siyah-P370045426
// No picture or price: they aren't in the link, and we found no way for a web page to ask n11 for them. See “Shops” in DESIGN.md.
export default {
  name: 'n11',
  owns: host => /(^|\.)n11\.com$/.test(host),
}
