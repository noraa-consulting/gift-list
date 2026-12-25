import { wordsIn } from '../../public/linkname.js'

// Links look like /oferta/lego-technic-42151-bugatti-bolide-13031112054, or /produkt/ with a longer code at the end
export default {
  name: 'Allegro',
  owns: host => /(^|\.)allegro\.(pl|cz|sk|hu)$/.test(host),
  title(parts) {
    const code = /-(\d{9,}|[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12})$/
    return wordsIn(parts.find(p => code.test(p))?.replace(code, '') ?? '', { codes: true })
  },
}
