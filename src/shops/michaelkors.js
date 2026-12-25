// Links look like /jet-set-large-logo-tote-bag/35F8GTVE7B.html
// No picture or price: they aren’t in the link, and Michael Kors answers other sites with a check for robots or an error.
export default {
  name: 'Michael Kors',
  owns: host => /(^|\.)michaelkors\.com$/.test(host),
}
