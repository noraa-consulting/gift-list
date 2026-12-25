// Links look like /item/3256811636280668.html, with only a number, so they have no name.
export default {
  name: 'AliExpress',
  owns: host => /(^|\.)aliexpress\.(com|us|ru)$/.test(host),
}
