// Links look like /us/45909716QA/item
// No name, picture or price: the link has only a number, and YOOX answers other sites with a check for robots or an error.
export default {
  name: 'YOOX',
  owns: host => /(^|\.)yoox\.com$/.test(host),
}
