// Links look like /item/938785779
// No name, picture or price: the link has only a number, and GunBroker turns away automatic questions.
export default {
  name: 'GunBroker',
  owns: host => /(^|\.)gunbroker\.com$/.test(host),
}
