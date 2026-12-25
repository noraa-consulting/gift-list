const pictureHost = 'https://res.cloudinary.com'

// Links look like /muumimuki-0-3-l-muumitalo-6411801001198
// No price: it isn't in the link, and we found no way for a web page to ask Tokmanni for it.
export default {
  name: 'Tokmanni',
  owns: host => /(^|\.)tokmanni\.fi$/.test(host),
  // Pictures are filed under the 13-digit barcode at the end.
  picture(url) {
    const number = url.pathname.match(/-(\d{13})\/?$/)?.[1]
    return number ? `${pictureHost}/tokmanni/image/upload/c_pad,b_white,f_auto,h_600,w_600/d_default.png/${number}.png` : ''
  },
  pictureHost,
  anonymous: true,
}
