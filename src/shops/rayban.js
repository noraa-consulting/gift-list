import { wordsIn } from '../../public/linkname.js'

// Links look like /usa/sunglasses/RB2140original%20wayfarer%20classic-black/805289126577
// No picture or price: they aren't in the link, and Ray-Ban answers other sites with a check for robots or an error.
export default {
  name: 'Ray-Ban',
  owns: host => /(^|\.)ray-ban\.com$/.test(host),
  // The name comes before the barcode, with the model number stuck to its front.
  title(parts) {
    if (!/^\d{12,13}$/.test(parts.at(-1))) return []
    return wordsIn((parts.at(-2) ?? '').replace(/^(R[A-Z]\d{4}[A-Z]*)?[\s+]*(UNISEX[\s+]*)?/, ''), { codes: true })
  },
}
