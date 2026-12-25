// Links look like /product/lego-classic-medium-creative-brick-box-10696-42147671/
// No picture or price: they aren’t in the link, and Kmart turned our questions away, so we couldn’t check for another way.
export default {
  name: 'Kmart',
  owns: host => /(^|\.)kmart\.com\.au$/.test(host),
}
