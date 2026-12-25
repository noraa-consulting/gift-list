// Links look like /p/dewalt-dcd778d2-sfgb-18v-2-x-2ah-li-ion-xr-brushless-cordless-combi-drill/420pu, which the general rules read well.
// No picture or price: they aren't in the link, and Screwfix turned our questions away, so we couldn't check.
export default {
  name: 'Screwfix',
  owns: host => /(^|\.)screwfix\.(com|ie)$/.test(host),
}
