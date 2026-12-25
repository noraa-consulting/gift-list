// Links look like /p/whitlock_sofa/2770438.html, which the general rules read well.
// No picture or price: they aren't in the link, and Ashley doesn’t let other sites read its pages.
export default {
  name: 'Ashley',
  owns: host => /(^|\.)ashleyfurniture\.com$/.test(host),
}
