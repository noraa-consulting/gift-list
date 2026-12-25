// Links look like /en-us/product/W0OO9102
// No name, picture or price: the link has only a code, and Oakley turned our questions away, so we couldn't check for another way.
export default {
  name: 'Oakley',
  owns: host => /(^|\.)oakley\.com$/.test(host),
}
