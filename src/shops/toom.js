// Links look like /p/vinylboden-brisbane-eiche-natur-braun-4-mm/7741990
// No picture or price: only some pictures can be worked out from the link, and toom doesn't let other sites read its pages.
export default {
  name: 'toom',
  owns: host => /(^|\.)toom\.de$/.test(host),
}
