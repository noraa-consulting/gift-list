const pictureHost = 'https://sp632.liverpool.com.mx'

// Links look like /tienda/pdp/consola-ps5-de-825-gb/1186785807?skuid=1186785807
// No price: it isn't in the link, and Liverpool doesn't let other sites read its pages.
export default {
  name: 'Liverpool',
  owns: host => /(^|\.)liverpool\.com\.mx$/.test(host),
  // Pictures are filed under the skuid, the number of the exact colour and size. The number in the path can be another one.
  picture(url) {
    const sku = url.searchParams.get('skuid')
    return url.pathname.startsWith('/tienda/pdp/') && /^\d{8,}$/.test(sku ?? '') ? `${pictureHost}/i/${sku}.jpg` : ''
  },
  pictureHost,
  anonymous: true,
}
