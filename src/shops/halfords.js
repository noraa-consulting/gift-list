// Links look like /cycling/bike-helmets/adult-bike-helmets/halfords-essential-cycle-helmet-335987.html
// No picture or price: pictures aren’t always filed under the number in the link, and Halfords doesn’t let other sites read its pages.
export default {
  name: 'Halfords',
  owns: host => /(^|\.)halfords\.com$/.test(host),
}
