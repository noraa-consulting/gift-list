// Links look like /product/lego-classic-medium-creative-brick-box-10696-42147671/
// No picture or price: they aren’t in the link, and Kmart answers other sites with a check for robots or an error.
export default {
  name: 'Kmart',
  owns: host => /(^|\.)kmart\.com\.au$/.test(host),
}
