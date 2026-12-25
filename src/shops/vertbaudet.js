// Links look like /lot-2-pyjama-bebe-ouverture-dos-vert-sauge.htm?ProductId=341020790
// No picture or price: they aren’t in the link, and Vertbaudet doesn’t let other sites read its pages.
export default {
  name: 'Vertbaudet',
  owns: host => /(^|\.)vertbaudet\.fr$/.test(host),
}
