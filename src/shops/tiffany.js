// Links look like /jewelry/necklaces-pendants/return-to-tiffany-sterling-silver-necklaces-pendants-1154458879.html
// No picture or price: they aren’t in the link, and Tiffany & Co. answers other sites with a check for robots or an error.
export default {
  name: 'Tiffany & Co.',
  owns: host => /(^|\.)tiffany\.com$/.test(host),
}
