// Links look like store.acer.com/en-us/aspire-5-laptop-a515-57-55bx
// No picture or price: they aren’t in the link, and Acer doesn’t let other sites read its pages.
export default {
  name: 'Acer',
  owns: host => /^(([a-z]{2}\.)?store\.|www\.)?acer\.com$/.test(host),
}
