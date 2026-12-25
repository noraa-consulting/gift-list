// Links look like /en/p/BAT7527
// No name, picture or price: the link has only the part number, and NAPA turned our questions away, so we couldn’t check for more.
export default {
  name: 'NAPA Auto Parts',
  owns: host => /(^|\.)napaonline\.com$/.test(host),
  title: () => [], // a part number isn’t a name
}
