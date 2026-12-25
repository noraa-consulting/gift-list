// Links look like /notebook-omnibook-x-flip-…-617771999.html, or only /617771999.html
// No picture or price: they aren’t in the link, and Paris doesn’t let other sites read its pages.
export default {
  name: 'Paris',
  owns: host => /(^|\.)paris\.cl$/.test(host),
}
