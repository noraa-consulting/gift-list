// Links look like /produto/7478916485/headset-gamer-usb. Some leave the name out.
export default {
  name: 'Americanas',
  owns: host => /(^|\.)americanas\.com\.br$/.test(host),
  // No prices: its catalogue answers, but doesn't let other sites read the answer.
}
