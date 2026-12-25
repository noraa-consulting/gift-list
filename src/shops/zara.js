// Links look like /us/en/zw-collection-satin-skirt-p06602110.html, which the general rules read well.
// No picture or price: they aren't in the link, and Zara answered us with a robot check, so we couldn't check for another way.
export default {
  name: 'Zara',
  owns: host => /(^|\.)zara\.com$/.test(host),
}
