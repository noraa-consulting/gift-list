// Links look like /Vestido-Tennis-Branco-1055453.html
export default {
  name: 'Dafiti',
  owns: host => /(^|\.)dafiti\.(com\.br|com\.ar|com\.co|cl)$/.test(host),
}
