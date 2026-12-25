// Links look like /annecy-midi-dress-2463748.html
export default {
  name: 'The Iconic',
  owns: host => /(^|\.)theiconic\.(com\.au|co\.nz)$/.test(host),
  // No picture or price: the link has neither, and The Iconic doesn't let other sites read its pages.
}
