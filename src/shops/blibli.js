// Links look like /p/sony-wh-ch520-wireless-headphone/is--SOS-60035-00724-00001
export default {
  name: 'Blibli',
  owns: host => /(^|\.)blibli\.com$/.test(host),
}
