const ask = 'https://www.bose.com/on/demandware.store/Sites-Bose_US-Site/en_US/Product-Variation?pid='
export default {
  links: [
    { link: 'https://www.bose.com/p/speakers/bose-soundlink-flex-portable-speaker-2nd-gen/SLFLXII-SPEAKERWIRELESS.html?dwvar_SLFLXII-SPEAKERWIRELESS_color=TWILIGHT%20BLUE&quantity=1', name: 'Bose soundlink flex portable speaker 2nd gen', says: { name: 'Bose SoundLink Flex Portable Speaker (2nd Gen)', picture: '', price: '$89' } },
    { link: 'https://www.bose.com/p/earbuds/bose-ultra-open-earbuds-2nd-gen/ULT2-HEADPHONEOPN.html', name: 'Bose ultra open earbuds 2nd gen', says: { name: 'Bose Ultra Open Earbuds (2nd Gen)', picture: '', price: '$259' } },
  ],
  answers: {
    [`${ask}SLFLXII-SPEAKERWIRELESS&dwvar_SLFLXII-SPEAKERWIRELESS_color=TWILIGHT%20BLUE&quantity=1`]: { product: { productName: 'Bose SoundLink Flex Portable Speaker (2nd Gen)', price: { sales: { decimalPrice: '89.00', currency: 'USD' } } } },
    [`${ask}ULT2-HEADPHONEOPN&quantity=1`]: { product: { productName: 'Bose Ultra Open Earbuds (2nd Gen)', price: { sales: { decimalPrice: '259.00', currency: 'USD' } } } },
  },
}
