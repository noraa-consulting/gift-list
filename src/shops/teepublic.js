// Links look like /t-shirt/51367278-look-at-me-being-all-festive-funny-retro-christmas
// No picture or price: they aren't in the link, and TeePublic doesn’t let other sites read its pages.
export default {
  name: 'TeePublic',
  owns: host => /(^|\.)teepublic\.com$/.test(host),
}
