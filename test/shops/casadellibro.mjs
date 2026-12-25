const link = 'https://www.casadellibro.com/libro-el-diario-intimo-del-papa-francisco/9791388522017/18880069'
const picture = 'https://imagessl7.casadellibro.com/a/l/t5/17/9791388522017.jpg'
export default {
  links: [
    { link, name: 'El diario intimo del papa francisco', picture, says: { name: 'El diario íntimo del papa Francisco', picture, price: '€17.95' } },
    { link: 'https://www.casadellibro.com/libro-donde-no-supe/9791388019760/18974086', name: 'Donde no supe', picture: 'https://imagessl0.casadellibro.com/a/l/t5/60/9791388019760.jpg' },
  ],
  // The block from the book's page, cut down
  answers: { [link]: [{ '@type': 'Book', name: 'El diario íntimo del papa Francisco', workExample: [{ isbn: '9791388522017', offers: [{ '@type': 'Offer', Price: '17.95', priceCurrency: 'EUR' }] }] }] },
}
