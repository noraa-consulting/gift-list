// Links look like /stare-hodinky-certina-7098980976
export default {
  name: 'Aukro',
  owns: host => /(^|\.)aukro\.cz$/.test(host),
  // No pictures or prices: the link has neither, and Aukro doesn't let other sites read its pages.
}
