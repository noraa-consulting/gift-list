// Links look like /gxwct100.html, with only Adorama's own code
// No name, picture or price: the link has only a code, and Adorama turned our question away, so we couldn't check for another way.
export default {
  name: 'Adorama',
  owns: host => /(^|\.)adorama\.com$/.test(host),
  title: () => [],
}
