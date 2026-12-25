// Links look like /shop/en-GB/products/326153453
// No name, picture or price: the link has only a number, and Tesco answers other sites with a check for robots or an error.
export default {
  name: 'Tesco',
  owns: host => /(^|\.)tesco\.com$/.test(host),
}
