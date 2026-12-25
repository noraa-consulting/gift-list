// Links look like /p/nike-court-vision-low-shoes-yellow-4142881, or on older pages /nike-court-vision-low-shoes-yellow-4142881.html
export default {
  name: 'Zalora',
  owns: host => /(^|\.)zalora\.(sg|com\.my|com\.ph|co\.id|com\.hk)$/.test(host),
  // No pictures or prices: the link has neither, and Zalora doesn't let other sites read its pages.
}
