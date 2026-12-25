// Links look like /products/3405548
// No name, picture or price: the link has only a number, and Musinsa turned our questions away, so we couldn't check.
export default {
  name: 'Musinsa',
  owns: host => /(^|\.)musinsa\.com$/.test(host),
}
