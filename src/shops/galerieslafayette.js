// Links look like /p/sac+a+main+margot+lisse-galeries+lafayette/2013148417088/320
// No picture or price: they aren’t in the link, and Galeries Lafayette turned our questions away, so we couldn’t check for another way.
export default {
  name: 'Galeries Lafayette',
  owns: host => /(^|\.)galerieslafayette\.com$/.test(host),
}
