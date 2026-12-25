// Links look like /en-us/product/W0OO9102
// No name, picture or price: the link has only a code, and Oakley answers other sites with a check for robots or an error.
export default {
  name: 'Oakley',
  owns: host => /(^|\.)oakley\.com$/.test(host),
}
