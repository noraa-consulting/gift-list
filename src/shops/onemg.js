// Links look like /drugs/augmentin-625-duo-tablet-138629, which the general rules read well.
// No picture or price: they aren't in the link, and 1mg doesn't let other sites read its pages.
export default {
  name: '1mg',
  owns: host => /(^|\.)1mg\.com$/.test(host),
}
