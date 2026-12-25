// Links look like /produto/7478916485/headset-gamer-usb. Some leave the name out.
// No picture or price: the link has neither. Its catalogue answers questions about both, but doesn't let other sites read the answer.
export default {
  name: 'Americanas',
  owns: host => /(^|\.)americanas\.com\.br$/.test(host),
}
