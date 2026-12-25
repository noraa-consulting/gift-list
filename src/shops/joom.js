// Links look like /en/products/5f328167891d920106186bc2, with no name, picture or price in them.
export default {
  name: 'Joom',
  owns: host => /(^|\.)joom\.com$/.test(host),
}
