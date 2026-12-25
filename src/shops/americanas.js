// Links look like /produto/7478916485/headset-gamer-usb. Some leave the name out.
// No picture or price: they aren't in the link, and we found no way for a web page to ask Americanas for them. See “Shops” in DESIGN.md.
export default {
  name: 'Americanas',
  owns: host => /(^|\.)americanas\.com\.br$/.test(host),
  // No prices: its catalogue answers, but doesn't let other sites read the answer.
}
