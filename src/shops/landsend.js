// Links look like /products/canvas-pocket-tote/id_299717
// No picture or price: they aren't in the link, and Lands’ End doesn’t let other sites read its pages.
export default {
  name: 'Lands’ End',
  owns: host => /(^|\.)landsend\.com$/.test(host),
}
