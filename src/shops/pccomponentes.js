// Links look like /logitech-g-pro-x-2-lightspeed-auriculares-inalambricos-bluetooth-gaming-negros
// No picture or price: they aren't in the link, and PcComponentes doesn’t let other sites read its pages.
export default {
  name: 'PcComponentes',
  owns: host => /(^|\.)pccomponentes\.com$/.test(host),
}
