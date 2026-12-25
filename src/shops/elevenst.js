// Links look like /products/9472995361, or /products/m/4041992058
// No name, picture or price: the link has only a number, and 11st didn't answer our questions, so we couldn't check.
export default {
  name: '11번가',
  owns: host => /(^|\.)11st\.co\.kr$/.test(host),
}
