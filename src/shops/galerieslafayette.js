// Links look like /p/sac+a+main+margot+lisse-galeries+lafayette/2013148417088/320
// No picture or price: they aren’t in the link, and Galeries Lafayette doesn’t let other sites read its pages.
export default {
  name: 'Galeries Lafayette',
  owns: host => /(^|\.)galerieslafayette\.com$/.test(host),
}
