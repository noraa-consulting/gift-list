// Links look like /us/en/zw-collection-satin-skirt-p06602110.html, which the general rules read well.
// No picture or price: they aren't in the link, and Zara doesn’t let other sites read its pages.
export default {
  name: 'Zara',
  owns: host => /(^|\.)zara\.com$/.test(host),
}
