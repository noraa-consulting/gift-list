// Links look like /philips-airfryer-xl-hd9270-96-zwart-16712844/
// No picture or price: they aren't in the link, and Wehkamp turned our questions away, so we couldn't check for them.
export default {
  name: 'Wehkamp',
  owns: host => /(^|\.)wehkamp\.nl$/.test(host),
}
