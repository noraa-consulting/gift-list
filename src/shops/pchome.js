// Links look like /prod/DGCQ39-A900KM2VP, with only a code
// No name, picture or price: the link has only a code, and PChome turned our questions away, so we couldn't check for more.
export default {
  name: 'PChome',
  owns: host => /^((www|24h|shopping)\.)?pchome\.com\.tw$/.test(host),
  title: () => [],
}
