// Links look like /en-us/p/jbl-clip-4-bluetooth-speakers-black/2f2671db-c6ae-4868-871c-de3145db7490
// No picture or price: they aren't in the link, and Back Market doesn’t let other sites read its pages.
export default {
  name: 'Back Market',
  owns: host => /(^|\.)backmarket\.com$/.test(host),
}
