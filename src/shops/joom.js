// Links look like /en/products/5f328167891d920106186bc2
// No name, picture or price: the link has only a code, and we found no way for a web page to ask Joom for them.
export default {
  name: 'Joom',
  owns: host => /(^|\.)joom\.com$/.test(host),
}
