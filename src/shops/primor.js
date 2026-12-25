// Links look like /es_es/calvin-klein-euphoria-signature-elixir-eau-de-parfum-intense-151847.html
// No picture or price: the picture is filed under a barcode that isn’t in the link, and we found no way for a web page to ask Primor for either.
export default {
  name: 'Primor',
  owns: host => /(^|\.)primor\.eu$/.test(host),
}
