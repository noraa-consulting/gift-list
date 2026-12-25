// Links look like /ip/Tablet-Samsung-Galaxy-Tab-A11/00880609784520, which the general rules read well.
// No picture or price: pictures are filed under a random code, and Lider only lets its own apps.lider.cl read its pages.
export default {
  name: 'Lider',
  owns: host => /(^|\.)lider\.cl$/.test(host),
}
