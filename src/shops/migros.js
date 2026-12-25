// Links look like /de/product/101541100000
// No name, picture or price: the link has only a number, and Migros doesn’t let other sites read its pages.
export default {
  name: 'Migros',
  owns: host => /(^|\.)migros\.ch$/.test(host),
  title: () => [], // “/product/mo/5071852” is not a gift called “Mo”
}
