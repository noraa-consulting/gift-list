import { wordsIn } from '../../public/linkname.js'

// Links look like /Home-Garden/Gemma-Tencel-Viscose-Rug/35502212/product.html
export default {
  name: 'Overstock',
  owns: host => /(^|\.)overstock\.com$/.test(host),
  title(parts) {
    const name = parts[parts.indexOf('product.html') - 2] ?? ''
    return wordsIn(name.replace(/-\d+-x-\d+$/, ''), { codes: true }) // sizes lose their marks: 8'6 x 11'6 becomes 86-x-116
  },
}
