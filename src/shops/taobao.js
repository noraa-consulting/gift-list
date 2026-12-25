// Links carry only the product's number, such as /item.htm?id=692815138312, so there's no name to read.
export default {
  name: 'Taobao',
  owns: host => /(^|\.)taobao\.com$/.test(host),
}
