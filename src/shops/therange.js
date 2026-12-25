// Links look like /p/snack-cup-with-straw-and-topper/p518087
// No picture or price: the picture's number isn't the one in the link, and The Range doesn't let other sites read its pages.
export default {
  name: 'The Range',
  owns: host => /(^|\.)therange\.co\.uk$/.test(host),
}
