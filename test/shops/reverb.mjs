const picture = 'https://rvb-img.reverb.com/i/s--fa9fge2k--/quality=medium-low,height=800,width=800,fit=contain/776b25e4-7f66-4821-ac51-30dc84ba4d87.jpeg'
export default {
  links: [
    { link: 'https://reverb.com/item/106246503-moog-claravox-centennial-theremin?utm_source=share', name: 'Moog claravox centennial theremin', says: { name: 'Moog Claravox Centennial Theremin', picture, price: '$2,650' } },
    { link: 'https://reverb.com/p/fender-player-ii-stratocaster', name: 'Fender player ii stratocaster' },
    { link: 'https://reverb.com/item/95766244' },
  ],
  answers: { 'https://api.reverb.com/api/listings/106246503': { title: 'Moog Claravox Centennial Theremin ', price: { amount: '2650.00', currency: 'USD' }, photos: [{ _links: { large_crop: { href: picture } } }] } },
}
