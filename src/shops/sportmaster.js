// Links look like /product/22892570299/
// No name, picture or price: the link has only a number, and Sportmaster didn’t answer us, so we couldn’t check.
export default {
  name: 'Sportmaster',
  owns: host => /(^|\.)sportmaster\.ru$/.test(host),
}
