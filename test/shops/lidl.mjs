const us = 'https://www.lidl.com/assets/gcp70af1cfbef504f89a47533921d81fce6.png'
const de = 'https://www.lidl.de/assets/gcpb347df0fb8ed46c3a6752d51bd78a4fa.jpg'
export default {
  links: [
    { link: 'https://lidl.com/p/silvercrest-silvercrest-space-heater/p11096227', name: 'Silvercrest space heater', says: { name: 'SilverCrest space heater', picture: us, price: '$119.99' } },
    { link: 'https://www.lidl.de/p/edition-wuerttemberg-schwarzriesling-qba-lieblich-literflasche-rotwein-2025/p100000271', name: 'Edition wuerttemberg schwarzriesling qba lieblich literflasche rotwein 2025', says: { name: 'Edition Württemberg Schwarzriesling QbA lieblich, Literflasche, Rotwein 2025', picture: de, price: '€3.99' } },
  ],
  answers: {
    'https://www.lidl.com/p/api/gridboxes/US/en?erpNumbers=11096227': [{ title: 'SilverCrest space heater', image: us, price: { price: 119.99, currencyCode: 'USD', variantsHaveDifferentPrices: false } }],
    'https://www.lidl.de/p/api/gridboxes/DE/de?erpNumbers=100000271': [{ title: 'Edition Württemberg Schwarzriesling QbA lieblich, Literflasche, Rotwein 2025', image: de, price: { price: 3.99, currencyCode: 'EUR', variantsHaveDifferentPrices: false } }],
  },
}
