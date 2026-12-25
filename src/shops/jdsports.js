// Links look like /product/red-new-era-mlb-new-york-yankees-9twenty-cap/19720199/
// No picture or price: pictures have a different number from the link, and JD Sports doesn't let other sites read its pages.
export default {
  name: 'JD Sports',
  owns: host => /(^|\.)jdsports\.(co\.uk|com)$/.test(host),
}
