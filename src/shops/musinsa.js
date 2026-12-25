// Links look like /products/3405548
// No name, picture or price: the link has only a number, and Musinsa doesn’t let other sites read its pages.
export default {
  name: 'Musinsa',
  owns: host => /(^|\.)musinsa\.com$/.test(host),
}
