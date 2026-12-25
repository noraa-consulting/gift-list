// Links look like urun.n11.com/bluetooth-kulaklik/kablosuz-kulakici-kulaklik-siyah-P370045426
export default {
  name: 'n11',
  owns: host => /(^|\.)n11\.com$/.test(host),
}
