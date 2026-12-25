// Links look like /item/938785779, with no name. GunBroker turns away automatic questions, so there is no picture or price.
export default {
  name: 'GunBroker',
  owns: host => /(^|\.)gunbroker\.com$/.test(host),
}
