// Links look like /philips-airfryer-xl-hd9270-96-zwart-16712844/
// No picture or price: they aren't in the link, and Wehkamp doesn’t let other sites read its pages.
export default {
  name: 'Wehkamp',
  owns: host => /(^|\.)wehkamp\.nl$/.test(host),
}
