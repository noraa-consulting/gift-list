// Links look like /listing/Coach-bag-5d902c4c2eb33f82152accbb. The general rules get the name right.
export default {
  name: 'Poshmark',
  owns: host => /(^|\.)poshmark\.(com|ca)$/.test(host),
}
