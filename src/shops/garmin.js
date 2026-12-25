const pictureHost = 'https://res.garmin.com'

// Links look like /en-US/p/802644/pn/010-13177-00, or only /en-US/p/1953453/
// No name or price: the link has only numbers, and Garmin doesn't let other sites read its pages.
export default {
  name: 'Garmin',
  owns: host => /(^|\.)garmin\.com$/.test(host),
  title: () => [],
  // Pictures are filed under the part number after /pn/, when the link has one.
  picture(url) {
    const part = url.pathname.match(/\/p\/\d+\/pn\/(\d{3}-[A-Z0-9]{5}-\d{2})\/?$/)?.[1]
    return part ? `${pictureHost}/en/products/${part}/v/cf-lg.jpg` : ''
  },
  pictureHost,
  anonymous: true,
}
