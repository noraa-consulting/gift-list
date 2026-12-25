// Links look like /shop/us/p/long-sleeve-essential-slim-ribbed-tee-63616555
// No picture or price: they aren't in the link, and Abercrombie & Fitch doesn’t let other sites read its pages.
export default {
  name: 'Abercrombie & Fitch',
  owns: host => /(^|\.)abercrombie\.com$/.test(host),
}
