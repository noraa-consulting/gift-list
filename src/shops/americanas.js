// Links look like /produto/7478916485/headset-gamer-usb. Some leave the name out.
// No picture or price: they aren’t in the link, and Americanas doesn’t let other sites read its pages.
export default {
  name: 'Americanas',
  owns: host => /(^|\.)americanas\.com\.br$/.test(host),
}
