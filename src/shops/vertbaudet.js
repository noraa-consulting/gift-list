// Links look like /lot-2-pyjama-bebe-ouverture-dos-vert-sauge.htm?ProductId=341020790
// No picture or price: Vertbaudet turned our questions away, so we couldn't check for them.
export default {
  name: 'Vertbaudet',
  owns: host => /(^|\.)vertbaudet\.fr$/.test(host),
}
