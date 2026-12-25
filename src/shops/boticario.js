// Links look like /produto/kit-presente-natal-liz-3-itens-2026/
// No picture or price: the picture's file name isn't in the link, and Boticário turned our questions away, so we couldn't check for a price.
export default {
  name: 'O Boticário',
  owns: host => /(^|\.)boticario\.com\.br$/.test(host),
}
