// Links look like /produto/kit-presente-natal-liz-3-itens-2026/
// No picture or price: the picture's file name isn't in the link, and O Boticário doesn’t let other sites read its pages.
export default {
  name: 'O Boticário',
  owns: host => /(^|\.)boticario\.com\.br$/.test(host),
}
