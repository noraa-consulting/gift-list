// Links look like /pampers-premium-care-tamanho-grande-com-68-tiras.html
// No picture or price: they aren’t in the link. Its product pages seemed open to other sites, but it then turned us away, so we couldn’t check that.
export default {
  name: 'Droga Raia',
  owns: host => /(^|\.)drogaraia\.com\.br$/.test(host),
}
