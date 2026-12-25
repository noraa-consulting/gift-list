// Links look like /us/en/p/re-nylon-shoulder-bag/1BC167_RV44_F0002_V_B1M
// No picture or price: where a picture is filed differs between products, so the link isn't enough, and Prada doesn't let other sites read its pages.
export default {
  name: 'Prada',
  owns: host => /(^|\.)prada\.com$/.test(host),
}
