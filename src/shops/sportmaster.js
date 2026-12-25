// Links look like /product/22892570299/
// No name, picture or price: the link has only a number, and Sportmaster doesn’t answer other sites.
export default {
  name: 'Sportmaster',
  owns: host => /(^|\.)sportmaster\.ru$/.test(host),
}
