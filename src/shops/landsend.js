// Links look like /products/canvas-pocket-tote/id_299717
// No picture or price: they aren't in the link, and Lands' End turned our questions away, so we couldn't check for another way.
export default {
  name: 'Lands’ End',
  owns: host => /(^|\.)landsend\.com$/.test(host),
}
