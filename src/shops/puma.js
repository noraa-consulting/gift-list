const pictureHost = 'https://images.puma.com'

// Links look like /us/en/pd/cuff-trend-womens-beanie/024056?swatch=02
// No price: it isn't in the link, and we found no way for a web page to ask PUMA for it.
export default {
  name: 'PUMA',
  owns: host => /^((www|us|eu|in)\.)?puma\.com$/.test(host),
  // Pictures are filed under the product number and the colour, which the link calls “swatch”. Without one we can't tell the colour.
  picture(url) {
    const number = url.pathname.match(/\/pd\/[^/]+\/(\d{6})\/?$/)?.[1], colour = url.searchParams.get('swatch')
    return number && /^\d{2}$/.test(colour ?? '') ? `${pictureHost}/image/upload/f_auto,q_auto,b_rgb:fafafa,w_600,h_600/global/${number}/${colour}/fnd/PNA/fmt/png` : ''
  },
  pictureHost,
  anonymous: true,
}
