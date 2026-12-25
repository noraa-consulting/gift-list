// Links look like /aero-original-brand-pullover-hoodie/81063559.html, which the general rules read well.
// No picture or price: they aren't in the link, and Aéropostale doesn’t let other sites read its pages.
export default {
  name: 'Aéropostale',
  owns: host => /(^|\.)aeropostale\.com$/.test(host),
}
