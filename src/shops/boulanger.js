// Links look like /ref/1239158
// No name, picture or price: the link has only a number, pictures are filed under another one, and Boulanger doesn’t let other sites read its pages.
export default {
  name: 'Boulanger',
  owns: host => /(^|\.)boulanger\.com$/.test(host),
}
