// Links look like /us/45909716QA/item
// No name, picture or price: the link has only a number, and YOOX turned our questions away, so we couldn't check for another way.
export default {
  name: 'YOOX',
  owns: host => /(^|\.)yoox\.com$/.test(host),
}
