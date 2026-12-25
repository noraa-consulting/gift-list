// Links look like /ua/konstruktor-lego-friends-advent-kalendar-2026-42698.html
// No picture or price: they aren’t in the link, and Comfy turned our questions away, so we couldn’t check for another way.
export default {
  name: 'Comfy',
  owns: host => /(^|\.)comfy\.ua$/.test(host),
  // “-otzyvy” is the page of reviews. Not the general rules: here a lone “s” is a word (“with”), and the maker’s code goes.
  title: parts => (parts.at(-1) ?? '').replace(/(-otzyvy)?\.html$/, '').split('-').filter(w => !/^(\d{5,}|(?=.*\d)(?=.*[a-z]).{8,})$/i.test(w)),
}
