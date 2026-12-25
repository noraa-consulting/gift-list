// Links look like /men-clothing-shorts/bedford-stretch-classic-fit-chino-short/565391.html
// No picture or price: the picture's number isn't the one in the link, and Ralph Lauren doesn't let other sites read its pages.
export default {
  name: 'Ralph Lauren',
  owns: host => /(^|\.)ralphlauren\.(com|co\.uk)$/.test(host),
}
