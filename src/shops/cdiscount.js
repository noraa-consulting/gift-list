// Links look like /electromenager/aspirateurs-nettoyeurs/aspirateur-main-sans/f-1101405-aacgn17473.html
export default {
  name: 'Cdiscount',
  owns: host => /(^|\.)cdiscount\.com$/.test(host),
}
