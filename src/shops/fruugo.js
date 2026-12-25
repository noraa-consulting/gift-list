// Links look like /bluetooth-usb-adapter-for-pc/p-409050568-866466659.
// No picture or price: the link has neither, and we found no way for a web page to ask Fruugo for them.
export default {
  name: 'Fruugo',
  owns: host => /(^|\.)(fruugo\.(com|us|ca|co\.uk|co\.nz|ie|de|at|fr|es|it|pt|nl|be|pl|se|dk|fi)|fruugo(australia|norge|schweiz)\.com)$/.test(host),
}
