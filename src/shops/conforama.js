import { wordsIn } from '../../public/linkname.js'

// Links look like /canape-salon-sejour/canape/canape-d-angle-convertible---noir/p/M42377912
export default {
  name: 'Conforama',
  owns: host => /(^|\.)conforama\.fr$/.test(host),
  title(parts) {
    const name = parts[parts.indexOf('p') - 1] ?? ''
    return wordsIn(name.replace(/(^|-)([dl])-(?=[aeiouyh])/gi, '$1$2’'), { codes: true }) // "d-angle" was "d'angle"
  },
  // No pictures or prices: the link has neither, and Conforama doesn't let other sites read its pages.
}
