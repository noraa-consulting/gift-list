// Links look like /book/a-game-of-cat-and-killer-9781538786710
// No picture or price: Powell’s turned our questions away, so we couldn’t check whether the link leads to either.
export default {
  name: 'Powell’s Books',
  owns: host => /(^|\.)powells\.com$/.test(host),
}
