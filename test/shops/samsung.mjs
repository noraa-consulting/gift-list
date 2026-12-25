const picture = 'https://images.samsung.com/is/image/samsung/p6pim/uk/sm-a376bzwgeub/gallery/uk-galaxy-a37-5g-sm-a376-sm-a376bzwgeub-551708146'
const ask = (country, model) => `https://searchapi.samsung.com/v6/front/b2c/product/card/detail/global?siteCode=${country}&modelList=${model}&saleSkuYN=N&onlyRequestSkuYN=Y&commonCodeYN=N`
const answer = (modelCode, displayName, largeUrl) => ({ response: { resultData: { productList: [{ modelList: [{ modelCode, displayName, largeUrl }] }] } } })
export default {
  links: [
    { link: 'https://www.samsung.com/uk/smartphones/galaxy-a/galaxy-a37-5g-awesome-white-256gb-sm-a376bzwgeub/', name: 'Galaxy a37 5g awesome white 256gb', says: { name: 'Galaxy A37 5G', picture: `${picture}?$650_519_PNG$`, price: '' } },
    { link: 'https://www.samsung.com/us/audio-accessories/swa-9500s-wireless-rear-speaker-kit-w-dolby-atmos-dts-x-sku-swa-9500s-za/', name: 'Swa 9500s wireless rear speaker kit w dolby atmos dts x', says: { name: 'Dolby ATMOS Wireless Rear Speaker Kit 9500S', picture: '', price: '' } },
    { link: 'https://www.samsung.com/us/computers/galaxy-book/galaxy-book6-pro/', name: 'Galaxy book6 pro' },
  ],
  answers: {
    [ask('uk', 'SM-A376BZWGEUB')]: answer('SM-A376BZWGEUB', 'Galaxy A37 5G', picture.replace('https:', '')),
    [ask('us', 'SWA-9500S%2FZA')]: answer('SWA-9500S/ZA', 'Dolby ATMOS Wireless Rear Speaker Kit 9500S'),
  },
}
