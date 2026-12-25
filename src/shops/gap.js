// Links look like /browse/product.do?pid=821270232
// No name, picture or price: the link has only a number, and Gap doesn’t let other sites read its pages.
export default {
  name: 'Gap',
  owns: host => /(^|\.)gap\.com$/.test(host),
  title: () => [],
}
