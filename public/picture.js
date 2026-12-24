// Pictures load straight from the shop, on each visitor's own device. We never store them.
// Best effort: a gift without a picture gets a drawing. Some shops send a one-dot picture for products they don't know.
export const pictureLoads = (url, anonymous) => new Promise(done => {
  const img = new Image()
  if (anonymous) img.crossOrigin = 'anonymous' // sends the shop no cookies
  img.onload = () => done(Math.min(img.naturalWidth, img.naturalHeight) >= 20)
  img.onerror = () => done(false)
  img.src = url
})
