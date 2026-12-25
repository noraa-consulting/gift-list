// Links look like /marin-12-oz.-white-recycled-stoneware-mug/s403146
// No picture or price: they aren't in the link, and Crate & Barrel turned our questions away, so we couldn't check for another way.
export default {
  name: 'Crate & Barrel',
  owns: host => /(^|\.)crateandbarrel\.com$/.test(host),
}
