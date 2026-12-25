// Links to a part look like /en/moreinfo.php?pk=6623876
// No name, picture or price: the link has only a number, and RockAuto doesn't let other sites read its pages.
export default {
  name: 'RockAuto',
  owns: host => /(^|\.)rockauto\.com$/.test(host),
  title: () => [],
}
