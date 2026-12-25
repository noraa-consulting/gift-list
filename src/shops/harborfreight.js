// Links look like /2-ton-low-profile-floor-jack-with-rapid-pump-slate-gray-70485.html
// No picture or price: they aren't in the link, and Harbor Freight turned our questions away, so we couldn't check for another way.
export default {
  name: 'Harbor Freight',
  owns: host => /(^|\.)harborfreight\.com$/.test(host),
}
