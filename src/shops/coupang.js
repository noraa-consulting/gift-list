// Links carry only the product's numbers, such as /vp/products/6742806778?itemId=15746690252, so there's no name to read.
export default {
  name: 'Coupang',
  owns: host => /(^|\.)coupang\.com$/.test(host),
}
