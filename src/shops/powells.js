// Links look like /book/a-game-of-cat-and-killer-9781538786710
// No picture or price: they aren’t in the link, and Powell’s Books doesn’t let other sites read its pages.
export default {
  name: 'Powell’s Books',
  owns: host => /(^|\.)powells\.com$/.test(host),
}
