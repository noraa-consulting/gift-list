// Most links are only a number, such as /g/1058484839. Longer ones have the name: /item/name-in-japanese/1196052961
// No picture or price: they aren't in the link, and we found no way for a web page to ask Qoo10 Japan for them. See “Shops” in DESIGN.md.
export default {
  name: 'Qoo10 Japan',
  owns: host => /(^|\.)qoo10\.jp$/.test(host),
}
