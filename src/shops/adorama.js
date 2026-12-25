// Links look like /gxwct100.html, with only Adorama's own code
// No name, picture or price: the link has only a code, and Adorama answers other sites with a check for robots or an error.
export default {
  name: 'Adorama',
  owns: host => /(^|\.)adorama\.com$/.test(host),
  title: () => [],
}
