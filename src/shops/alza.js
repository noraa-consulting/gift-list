// Links look like /hracky/lego-technic-42176-zavodni-auto-porsche-gt4-e-performance-d12343020.htm
// No picture or price: they aren't in the link, and Alza turned our questions away, so we couldn't check for them.
export default {
  name: 'Alza',
  owns: host => /(^|\.)alza\.(cz|sk)$/.test(host),
}
