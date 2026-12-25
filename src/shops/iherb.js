// Links look like /pr/california-gold-nutrition-lactobif-30-probiotics-60-veggie-capsules/64009
// No picture or price: pictures are filed under a brand code that isn't in the link, and iHerb turned our questions away, so we couldn't check for a price.
export default {
  name: 'iHerb',
  owns: host => /(^|\.)iherb\.com$/.test(host),
}
