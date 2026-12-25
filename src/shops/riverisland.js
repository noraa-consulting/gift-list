// Links look like /us/p/black-peplum-midi-dress-946043, which the general rules read well.
// No picture or price: they aren't in the link, and River Island answered us with a robot check, so we couldn't check for another way.
export default {
  name: 'River Island',
  owns: host => /(^|\.)riverisland\.com$/.test(host),
}
