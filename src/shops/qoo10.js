// Most links are only a number, such as /g/1058484839. Longer ones have the name: /item/name-in-japanese/1196052961
export default {
  name: 'Qoo10 Japan',
  owns: host => /(^|\.)qoo10\.jp$/.test(host),
}
