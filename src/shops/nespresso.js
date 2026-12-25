// Links look like /us/en/order/machines/vertuo/vertuo-pop-plus-coconut-white
// No picture or price: they aren't in the link, and Nespresso doesn't let other sites read its product pages.
export default {
  name: 'Nespresso',
  owns: host => /(^|\.)nespresso\.com$/.test(host),
}
