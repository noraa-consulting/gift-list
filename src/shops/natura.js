// Links look like /p/desodorante-perfume-essencial-masculino-100-ml/NATBRA-76420
// No picture or price: they aren't in the link, and Natura turned our questions away, so we couldn't check.
export default {
  name: 'Natura',
  owns: host => /(^|\.)natura\.com\.br$/.test(host),
}
