// Links carry only the product's number, such as /100012043978.html, so there's no name to read.
export default {
  name: 'JD.com',
  owns: host => /(^|\.)jd\.(com|hk)$/.test(host),
}
