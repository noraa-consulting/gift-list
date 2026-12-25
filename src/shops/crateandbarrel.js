// Links look like /marin-12-oz.-white-recycled-stoneware-mug/s403146
// No picture or price: they aren't in the link, and Crate & Barrel answers other sites with a check for robots or an error.
export default {
  name: 'Crate & Barrel',
  owns: host => /(^|\.)crateandbarrel\.com$/.test(host),
}
