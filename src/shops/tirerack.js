import { wordsIn } from '../../public/linkname.js'

// Links look like /tires/tires.jsp?tireMake=Michelin&tireModel=Defender2&partnum=355HR8DEF2XL
// No picture or price: they aren't in the link, and Tire Rack answers other sites with a check for robots or an error.
export default {
  name: 'Tire Rack',
  owns: host => /(^|\.)tirerack\.com$/.test(host),
  // The maker and model are after the "?", so move them to where the name is read from.
  open(url) {
    const model = url.searchParams.get('tireModel')
    return model ? new URL(`/${encodeURIComponent(`${url.searchParams.get('tireMake') ?? ''} ${model}`)}`, url) : url
  },
  title: parts => wordsIn(parts.at(-1) ?? '', { codes: true }),
}
