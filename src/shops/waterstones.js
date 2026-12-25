import { wordsIn } from '../../public/linkname.js'

// Links look like /book/taiwan-travelogue/y-ng-shu-ng-zi/lin-king/9781918975031, the name then the authors
// No picture or price: not every picture's address follows from the link, and Waterstones turned our question away, so we couldn't check.
export default {
  name: 'Waterstones',
  owns: host => /(^|\.)waterstones\.com$/.test(host),
  title: parts => parts[0] === 'book' && parts[1] ? wordsIn(parts[1], { codes: true }) : [],
}
