// Links look like /uk/en/p/slow-down-bath-bomb
// No picture or price: they aren't in the link, and Lush doesn’t let other sites read its pages.
export default {
  name: 'Lush',
  owns: host => /(^|\.)lush\.com$/.test(host),
}
