// Links look like /product/100000001002160043/
// No name, picture or price: the link has only a number, pictures' addresses end in a part that differs by product, and Yodobashi doesn’t let other sites read its pages.
export default {
  name: 'Yodobashi',
  owns: host => /(^|\.)yodobashi\.com$/.test(host),
}
