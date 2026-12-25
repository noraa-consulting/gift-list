const pictureHost = 'https://gdimg.gmarket.co.kr'

// Links look like item.gmarket.co.kr/Item?goodscode=3229985317
export default {
  name: 'Gmarket',
  owns: host => /(^|\.)gmarket\.co\.kr$/.test(host),
  title: () => [], // only numbers, never a name
  // Pictures are filed under the product number. It's written both "goodscode" and "goodsCode".
  picture(url) {
    const number = [...url.searchParams].find(([key]) => key.toLowerCase() === 'goodscode')?.[1]
    return /^\d{9,10}$/.test(number ?? '') ? `${pictureHost}/${number}/still/600` : ''
  },
  pictureHost,
  anonymous: true,
}
