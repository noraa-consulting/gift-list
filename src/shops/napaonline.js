// Links look like /en/p/BAT7527
// No name, picture or price: the link has only the part number, and NAPA Auto Parts doesn’t let other sites read its pages.
export default {
  name: 'NAPA Auto Parts',
  owns: host => /(^|\.)napaonline\.com$/.test(host),
  title: () => [], // a part number isn’t a name
}
