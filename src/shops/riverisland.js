// Links look like /us/p/black-peplum-midi-dress-946043, which the general rules read well.
// No picture or price: they aren't in the link, and River Island doesn’t let other sites read its pages.
export default {
  name: 'River Island',
  owns: host => /(^|\.)riverisland\.com$/.test(host),
}
