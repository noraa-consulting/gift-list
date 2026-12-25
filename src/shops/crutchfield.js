// Links look like /p_007B10PK/Crutchfield-Banana-Connectors-10-pk.html
// No picture or price: the picture's folder isn't in the link, and Crutchfield doesn't let other sites read its pages.
export default {
  name: 'Crutchfield',
  owns: host => /(^|\.)crutchfield\.com$/.test(host),
}
