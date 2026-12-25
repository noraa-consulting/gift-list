// Links look like /shop/en-GB/products/326153453
// No name, picture or price: the link has only a number, and Tesco turned our questions away, so we couldn't check for another way.
export default {
  name: 'Tesco',
  owns: host => /(^|\.)tesco\.com$/.test(host),
}
