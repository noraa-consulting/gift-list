// Links look like /US/en/product/the-north-face-leather-pack-1996-nuptse-leather-jacket_R04724842/
// No picture or price: the picture's address needs a colour that isn't in the link, and Selfridges turned our questions away, so we couldn't check.
export default {
  name: 'Selfridges',
  owns: host => /(^|\.)selfridges\.com$/.test(host),
}
