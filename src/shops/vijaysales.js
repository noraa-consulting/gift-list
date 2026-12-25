// Links look like /p/P260976/260976/apple-iphone-18-pro-256gb-storage-black, which the general rules read well.
// No picture or price: pictures are filed under their own file names, not in the link, and we found no way for a web page to ask Vijay Sales for them.
export default {
  name: 'Vijay Sales',
  owns: host => /(^|\.)vijaysales\.com$/.test(host),
}
