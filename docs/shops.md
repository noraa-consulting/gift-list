# The top 100 online marketplaces, and what we can get from each

`npm run shops` makes this page from `docs/shops.json`, `docs/shops-intro.md` and each shop's examples in `test/shops/`.

**Most of these order counts are estimates.** Few shops publish how many orders they get. The basis says how far to trust each one:
- **reported**: from the shop's own numbers. Three are scaled up from part of a year, or count items instead of orders, and say so.
- **sales**: money taken, divided by an average order that we assumed, unless it says the average was reported. Good for the rough position, not the exact one. The average for Chinese shops is a guess, and it decides their order at the top.
- **visits**: website visits, with 1 in 40 assumed to end in an order. This is the weakest. The visits are from March 2023, and they leave out apps, so shops that people mostly use through an app are ranked too low. Rakuten, Flipkart, Lazada and AliExpress are likely among them.

The same shop can also have very different sales in different sources. Shops that have closed or no longer sell to the public were left out where we knew. SHEIN isn't here because we found no figure for it that could be compared.

**Name** comes from the words in the link, or from the shop. **Picture** and **Price** say whether we can get them for at least some links. A price only comes from shops that let a web page ask them about a product. Most don't, and we don't get around that, because lookups happen on the list maker's own device and never on our server.

| | Shop | Orders a year | Basis | How we got the number | Name | Picture | Price |
|---|---|---|---|---|---|---|---|
| 1 | Pinduoduo | 97.6 billion | sales | $780.5 billion sold, at an assumed $8 an order. [Source](https://ecdb.com/blog/top-10-global-platform-ranking/5213/) | – | – | – |
| 2 | Douyin | 54.7 billion | sales | $656.4 billion sold, at an assumed $12 an order. [Source](https://ecdb.com/blog/top-10-global-platform-ranking/5213/) | – | – | – |
| 3 | Taobao | 48.3 billion | sales | $723.8 billion sold, at an assumed $15 an order. [Source](https://www.salehoo.com/learn/top-online-marketplaces-worldwide) | – | – | – |
| 4 | Tmall | 27.3 billion | sales | $682.7 billion sold, at an assumed $25 an order. [Source](https://www.salehoo.com/learn/top-online-marketplaces-worldwide) | – | – | – |
| 5 | Kuaishou | 24.4 billion | sales | $220 billion sold, at an assumed $9 an order. [Source](https://ecdb.com/blog/article/5223) | – | – | – |
| 6 | Amazon | 18.8 billion | sales | $846.1 billion sold, at an assumed $45 an order. [Source](https://ecdb.com/blog/top-10-global-platform-ranking/5213/) | yes | yes | – |
| 7 | Shopee | 13.9 billion | reported | 13.9 billion orders in 2025. [Source](https://teknologi.bisnis.com/read/20260311/84/1959296/shopee-catat-pertumbuhan-sepanjang-2025-transaksi-bruto-tembus-rp2150-triliun) | yes | – | – |
| 8 | JD.com | 12.3 billion | sales | $555.7 billion sold, at an assumed $45 an order. [Source](https://ecdb.com/blog/article/5223) | – | – | – |
| 9 | Wildberries | 6.49 billion | sales | 6.1 trillion roubles sold in 2025, at 940 roubles an order (the average reported for the shop). [Source](https://oborot.ru/news/data-insight-srednij-chek-na-wildberries-vyros-vpervye-s-2023-goda-do-940-rublej-u-ozona-i-yandeks-marketa-gorazdo-bolshe-i271661.html) | – | – | – |
| 10 | TikTok Shop | 5.36 billion | sales | $64.3 billion sold, at an assumed $12 an order. [Source](https://technode.global/2026/02/11/tiktoks-southeast-asia-doubles-gmv-year-on-year-to-45-6b-in-2025/) | yes | – | – |
| 11 | Temu | 3.08 billion | sales | $92.5 billion sold (its parent’s total, less Pinduoduo’s), at an assumed $30 an order. [Source](https://ecdb.com/blog/article/5223) | yes | – | – |
| 12 | Ozon | 2.48 billion | reported | 2.481 billion orders in 2025. [Source](https://www.uzdaily.uz/en/ozons-turnover-in-uzbekistan-nearly-quadruples-in-2025/) | yes | – | – |
| 13 | Mercado Libre | 2.3 billion | reported | about 2.3 billion items in 2025, from its quarterly figures, with one quarter estimated. Items, not orders, so it’s on the high side. [Source](https://news.mercadolibre.com/en/financial-results-first-quarter-2025) | yes | – | – |
| 14 | Walmart | 2.02 billion | sales | $121 billion sold, at an assumed $60 an order. [Source](https://www.edesk.com/blog/biggest-online-marketplaces-in-the-world/) | yes | – | – |
| 15 | Coupang | 1.91 billion | sales | $57.2 billion sold, at an assumed $30 an order. [Source](https://ecdb.com/resources/sample-data/retailer/coupang) | – | – | – |
| 16 | eBay | 1.77 billion | sales | $79.6 billion sold, at an assumed $45 an order. [Source](https://fashionunited.de/nachrichten/business/ebay-umsatzplus-und-depop-ubernahme/2026021865485) | yes | – | – |
| 17 | Meesho | 1.73 billion | reported | 1.3 billion orders in the nine months to December 2024, scaled to a year. [Source](https://investor.meesho.com/announcements/meesho-reports-strong-growth-in-indian-e-commerce-187-million-annual-transacting-users-place-1-3-billion-orders-in-9-months-ended-dec-24) | yes | – | – |
| 18 | Trendyol | 700 million | sales | $14 billion sold, at an assumed $20 an order. [Source](https://ecdb.com/resources/sample-data/retailer/trendyol) | yes | – | – |
| 19 | Vinted | 488 million | sales | $12.2 billion sold (€10.8 billion), at an assumed $25 an order. [Source](https://onlinemarktplatz.de/266461/vinted-geschaeftsbericht-2025/) | yes | – | – |
| 20 | Etsy | 315 million | sales | $12.6 billion sold in 2024, at an assumed $40 an order. [Source](https://www.edesk.com/blog/biggest-online-marketplaces-in-the-world/) | yes | – | – |
| 21 | Zalando | 279 million | reported | 278.6 million orders in 2025. [Source](https://corporate.zalando.com/node/10959) | yes | – | – |
| 22 | Rakuten Ichiba | 169 million | visits | 563.37 million visits a month (March 2023), assuming 1 in 40 leads to an order. [Source](https://www.webretailer.com/b/online-marketplaces) | – | – | – |
| 23 | AliExpress | 158 million | visits | 525.45 million visits a month (March 2023), assuming 1 in 40 leads to an order. [Source](https://www.webretailer.com/b/online-marketplaces) | – | – | – |
| 24 | Hepsiburada | 87.5 million | reported | 87.5 million orders in 2025. [Source](https://www.financialcontent.com/article/gnwcq-2026-2-26-hepsiburada-announces-fourth-quarter-and-full-year-2025-financial-results) | yes | – | – |
| 25 | Lazada | 63.5 million | visits | 211.72 million visits a month (March 2023), assuming 1 in 40 leads to an order. [Source](https://www.webretailer.com/b/online-marketplaces) | yes | – | – |
| 26 | Allegro | 59.6 million | visits | 198.62 million visits a month (March 2023), assuming 1 in 40 leads to an order. [Source](https://www.webretailer.com/b/online-marketplaces) | yes | – | – |
| 27 | Flipkart | 48.3 million | visits | 161.1 million visits a month (March 2023), assuming 1 in 40 leads to an order. [Source](https://www.webretailer.com/b/online-marketplaces) | yes | – | – |
| 28 | Target | 47.5 million | visits | 158.4 million visits a month (March 2023), assuming 1 in 40 leads to an order. [Source](https://www.webretailer.com/b/online-marketplaces) | yes | – | – |
| 29 | Mercari | 37.7 million | visits | 125.55 million visits a month (March 2023), assuming 1 in 40 leads to an order. [Source](https://www.webretailer.com/b/online-marketplaces) | – | yes | – |
| 30 | Wayfair | 37.4 million | visits | 124.79 million visits a month (March 2023), assuming 1 in 40 leads to an order. [Source](https://www.webretailer.com/b/online-marketplaces) | yes | – | – |
| 31 | Tokopedia | 32.4 million | visits | 108.1 million visits a month (March 2023), assuming 1 in 40 leads to an order. [Source](https://www.webretailer.com/b/online-marketplaces) | yes | – | – |
| 32 | ASOS | 21.3 million | visits | 70.85 million visits a month (March 2023), assuming 1 in 40 leads to an order. [Source](https://www.webretailer.com/b/online-marketplaces) | yes | – | – |
| 33 | Jumia | 20.4 million | reported | 5.1 million orders in the first quarter of 2025, times four. [Source](https://techcabal.com/2025/05/19/jumias-q1-2025-more-orders-less-money-tougher-market/) | yes | yes | – |
| 34 | Myntra | 18.6 million | visits | 62 million visits a month (March 2023), assuming 1 in 40 leads to an order. [Source](https://www.webretailer.com/b/online-marketplaces) | yes | – | – |
| 35 | Poshmark | 18.4 million | visits | 61.37 million visits a month (March 2023), assuming 1 in 40 leads to an order. [Source](https://www.webretailer.com/b/online-marketplaces) | yes | – | – |
| 36 | bol | 17.7 million | visits | 59.1 million visits a month (March 2023), assuming 1 in 40 leads to an order. [Source](https://www.webretailer.com/b/online-marketplaces) | yes | – | – |
| 37 | Kaufland | 17.6 million | visits | 58.81 million visits a month (March 2023), assuming 1 in 40 leads to an order. [Source](https://www.webretailer.com/b/online-marketplaces) | – | – | – |
| 38 | OTTO | 16.8 million | visits | 56 million visits a month (March 2023), assuming 1 in 40 leads to an order. [Source](https://www.webretailer.com/b/online-marketplaces) | yes | – | – |
| 39 | Falabella | 16.2 million | visits | 53.99 million visits a month (March 2023), assuming 1 in 40 leads to an order. [Source](https://www.webretailer.com/b/online-marketplaces) | yes | yes | – |
| 40 | eMAG | 14.5 million | visits | 48.32 million visits a month (March 2023), assuming 1 in 40 leads to an order. [Source](https://www.webretailer.com/b/online-marketplaces) | yes | – | – |
| 41 | Casas Bahia | 14.2 million | visits | 47.5 million visits a month (March 2023), assuming 1 in 40 leads to an order. [Source](https://www.webretailer.com/b/online-marketplaces) | yes | – | – |
| 42 | Discogs | 13.5 million | visits | 45.1 million visits a month (March 2023), assuming 1 in 40 leads to an order. [Source](https://www.webretailer.com/b/online-marketplaces) | yes | – | – |
| 43 | ZOZOTOWN | 12.8 million | visits | 42.7 million visits a month (March 2023), assuming 1 in 40 leads to an order. [Source](https://www.webretailer.com/b/online-marketplaces) | – | – | – |
| 44 | Americanas | 12.6 million | visits | 41.92 million visits a month (March 2023), assuming 1 in 40 leads to an order. [Source](https://www.webretailer.com/b/online-marketplaces) | yes | – | – |
| 45 | Decathlon | 12.2 million | visits | 40.5 million visits a month (March 2023), assuming 1 in 40 leads to an order. [Source](https://www.webretailer.com/b/online-marketplaces) | yes | yes | yes |
| 46 | Marktplaats | 12.2 million | visits | 40.5 million visits a month (March 2023), assuming 1 in 40 leads to an order. [Source](https://www.webretailer.com/b/online-marketplaces) | yes | – | – |
| 47 | Gmarket | 11.6 million | visits | 38.6 million visits a month (March 2023), assuming 1 in 40 leads to an order. [Source](https://www.webretailer.com/b/online-marketplaces) | – | yes | – |
| 48 | ManoMano | 11 million | visits | 36.7 million visits a month (March 2023), assuming 1 in 40 leads to an order. [Source](https://www.webretailer.com/b/online-marketplaces) | yes | – | – |
| 49 | Fnac | 10.9 million | visits | 36.48 million visits a month (March 2023), assuming 1 in 40 leads to an order. [Source](https://www.webretailer.com/b/online-marketplaces) | yes | – | – |
| 50 | Cdiscount | 9.66 million | visits | 32.2 million visits a month (March 2023), assuming 1 in 40 leads to an order. [Source](https://www.webretailer.com/b/online-marketplaces) | yes | – | – |
| 51 | Extra | 9.21 million | visits | 30.7 million visits a month (March 2023), assuming 1 in 40 leads to an order. [Source](https://www.webretailer.com/b/online-marketplaces) | yes | – | – |
| 52 | StockX | 9.1 million | visits | 30.32 million visits a month (March 2023), assuming 1 in 40 leads to an order. [Source](https://www.webretailer.com/b/online-marketplaces) | yes | yes | – |
| 53 | n11 | 8.94 million | visits | 29.8 million visits a month (March 2023), assuming 1 in 40 leads to an order. [Source](https://www.webretailer.com/b/online-marketplaces) | yes | – | – |
| 54 | Bandcamp | 8.76 million | visits | 29.2 million visits a month (March 2023), assuming 1 in 40 leads to an order. [Source](https://www.webretailer.com/b/online-marketplaces) | yes | – | – |
| 55 | Farfetch | 8.73 million | visits | 29.1 million visits a month (March 2023), assuming 1 in 40 leads to an order. [Source](https://www.webretailer.com/b/online-marketplaces) | yes | – | – |
| 56 | Kroger | 8.46 million | visits | 28.2 million visits a month (March 2023), assuming 1 in 40 leads to an order. [Source](https://www.webretailer.com/b/online-marketplaces) | yes | yes | – |
| 57 | La Redoute | 7.39 million | visits | 24.64 million visits a month (March 2023), assuming 1 in 40 leads to an order. [Source](https://www.webretailer.com/b/online-marketplaces) | – | – | – |
| 58 | Overstock | 7.01 million | visits | 23.38 million visits a month (March 2023), assuming 1 in 40 leads to an order. [Source](https://www.webretailer.com/b/online-marketplaces) | yes | – | – |
| 59 | Blibli | 6.96 million | visits | 23.2 million visits a month (March 2023), assuming 1 in 40 leads to an order. [Source](https://www.webretailer.com/b/online-marketplaces) | yes | – | – |
| 60 | Netshoes | 6.91 million | visits | 23.03 million visits a month (March 2023), assuming 1 in 40 leads to an order. [Source](https://www.webretailer.com/b/online-marketplaces) | yes | – | – |
| 61 | Dafiti | 6.61 million | visits | 22.03 million visits a month (March 2023), assuming 1 in 40 leads to an order. [Source](https://www.webretailer.com/b/online-marketplaces) | yes | – | – |
| 62 | Houzz | 6.29 million | visits | 20.96 million visits a month (March 2023), assuming 1 in 40 leads to an order. [Source](https://www.webretailer.com/b/online-marketplaces) | yes | – | – |
| 63 | Fruugo | 6.02 million | visits | 20.08 million visits a month (March 2023), assuming 1 in 40 leads to an order. [Source](https://www.webretailer.com/b/online-marketplaces) | yes | – | – |
| 64 | Trade Me | 5.94 million | visits | 19.8 million visits a month (March 2023), assuming 1 in 40 leads to an order. [Source](https://www.webretailer.com/b/online-marketplaces) | – | – | – |
| 65 | Lamoda | 5.66 million | visits | 18.85 million visits a month (March 2023), assuming 1 in 40 leads to an order. [Source](https://www.webretailer.com/b/online-marketplaces) | yes | – | – |
| 66 | Barnes & Noble | 5.61 million | visits | 18.7 million visits a month (March 2023), assuming 1 in 40 leads to an order. [Source](https://www.webretailer.com/b/online-marketplaces) | yes | – | – |
| 67 | Wish | 5.13 million | visits | 17.1 million visits a month (March 2023), assuming 1 in 40 leads to an order. [Source](https://www.webretailer.com/b/online-marketplaces) | yes | yes | yes |
| 68 | Newegg | 5.07 million | visits | 16.91 million visits a month (March 2023), assuming 1 in 40 leads to an order. [Source](https://www.webretailer.com/b/online-marketplaces) | yes | – | – |
| 69 | The RealReal | 5.04 million | visits | 16.8 million visits a month (March 2023), assuming 1 in 40 leads to an order. [Source](https://www.webretailer.com/b/online-marketplaces) | yes | – | – |
| 70 | Yahoo! Shopping Japan | 4.8 million | visits | 16 million visits a month (March 2023), assuming 1 in 40 leads to an order. [Source](https://www.webretailer.com/b/online-marketplaces) | – | yes | – |
| 71 | Reverb | 4.73 million | visits | 15.77 million visits a month (March 2023), assuming 1 in 40 leads to an order. [Source](https://www.webretailer.com/b/online-marketplaces) | yes | yes | yes |
| 72 | Best Buy Canada | 4.68 million | visits | 15.6 million visits a month (March 2023), assuming 1 in 40 leads to an order. [Source](https://www.webretailer.com/b/online-marketplaces) | yes | yes | – |
| 73 | GunBroker | 4.59 million | visits | 15.3 million visits a month (March 2023), assuming 1 in 40 leads to an order. [Source](https://www.webretailer.com/b/online-marketplaces) | – | – | – |
| 74 | noon | 4.5 million | visits | 15 million visits a month (March 2023), assuming 1 in 40 leads to an order. [Source](https://www.webretailer.com/b/online-marketplaces) | yes | – | – |
| 75 | AbeBooks | 4.35 million | visits | 14.5 million visits a month (March 2023), assuming 1 in 40 leads to an order. [Source](https://www.webretailer.com/b/online-marketplaces) | yes | yes | – |
| 76 | Joom | 4.13 million | visits | 13.77 million visits a month (March 2023), assuming 1 in 40 leads to an order. [Source](https://www.webretailer.com/b/online-marketplaces) | – | – | – |
| 77 | Tiki | 4.11 million | visits | 13.7 million visits a month (March 2023), assuming 1 in 40 leads to an order. [Source](https://www.webretailer.com/b/online-marketplaces) | yes | – | – |
| 78 | GOAT | 3.99 million | visits | 13.3 million visits a month (March 2023), assuming 1 in 40 leads to an order. [Source](https://www.webretailer.com/b/online-marketplaces) | yes | – | – |
| 79 | Takealot | 3.84 million | visits | 12.8 million visits a month (March 2023), assuming 1 in 40 leads to an order. [Source](https://www.webretailer.com/b/online-marketplaces) | yes | – | – |
| 80 | Snapdeal | 3.81 million | visits | 12.7 million visits a month (March 2023), assuming 1 in 40 leads to an order. [Source](https://www.webretailer.com/b/online-marketplaces) | yes | – | – |
| 81 | Qoo10 Japan | 3.69 million | visits | 12.3 million visits a month (March 2023), assuming 1 in 40 leads to an order. [Source](https://www.webretailer.com/b/online-marketplaces) | yes | – | – |
| 82 | Tradera | 3.41 million | visits | 11.37 million visits a month (March 2023), assuming 1 in 40 leads to an order. [Source](https://www.webretailer.com/b/online-marketplaces) | yes | – | – |
| 83 | Darty | 3.38 million | visits | 11.25 million visits a month (March 2023), assuming 1 in 40 leads to an order. [Source](https://www.webretailer.com/b/online-marketplaces) | yes | – | – |
| 84 | G2A | 3.33 million | visits | 11.1 million visits a month (March 2023), assuming 1 in 40 leads to an order. [Source](https://www.webretailer.com/b/online-marketplaces) | yes | – | – |
| 85 | Conforama | 3.29 million | visits | 10.97 million visits a month (March 2023), assuming 1 in 40 leads to an order. [Source](https://www.webretailer.com/b/online-marketplaces) | yes | – | – |
| 86 | Worten | 3.29 million | visits | 10.97 million visits a month (March 2023), assuming 1 in 40 leads to an order. [Source](https://www.webretailer.com/b/online-marketplaces) | yes | – | – |
| 87 | Ricardo | 3.28 million | visits | 10.94 million visits a month (March 2023), assuming 1 in 40 leads to an order. [Source](https://www.webretailer.com/b/online-marketplaces) | yes | – | – |
| 88 | Grailed | 3.15 million | visits | 10.5 million visits a month (March 2023), assuming 1 in 40 leads to an order. [Source](https://www.webretailer.com/b/online-marketplaces) | yes | – | – |
| 89 | Ponto | 3.03 million | visits | 10.1 million visits a month (March 2023), assuming 1 in 40 leads to an order. [Source](https://www.webretailer.com/b/online-marketplaces) | yes | – | – |
| 90 | ShopGoodwill | 2.91 million | visits | 9.7 million visits a month (March 2023), assuming 1 in 40 leads to an order. [Source](https://www.webretailer.com/b/online-marketplaces) | yes | – | – |
| 91 | Sears | 2.79 million | visits | 9.3 million visits a month (March 2023), assuming 1 in 40 leads to an order. [Source](https://www.webretailer.com/b/online-marketplaces) | yes | – | – |
| 92 | Digitec Galaxus | 2.74 million | visits | 9.12 million visits a month (March 2023), assuming 1 in 40 leads to an order. [Source](https://www.webretailer.com/b/online-marketplaces) | yes | – | – |
| 93 | Vestiaire Collective | 2.55 million | visits | 8.5 million visits a month (March 2023), assuming 1 in 40 leads to an order. [Source](https://www.webretailer.com/b/online-marketplaces) | yes | – | – |
| 94 | 1stDibs | 2.52 million | visits | 8.4 million visits a month (March 2023), assuming 1 in 40 leads to an order. [Source](https://www.webretailer.com/b/online-marketplaces) | yes | – | – |
| 95 | Depop | 2.46 million | visits | 8.2 million visits a month (March 2023), assuming 1 in 40 leads to an order. [Source](https://www.webretailer.com/b/online-marketplaces) | yes | – | – |
| 96 | The Iconic | 2.38 million | visits | 7.93 million visits a month (March 2023), assuming 1 in 40 leads to an order. [Source](https://www.webretailer.com/b/online-marketplaces) | yes | – | – |
| 97 | Desertcart | 2.28 million | visits | 7.61 million visits a month (March 2023), assuming 1 in 40 leads to an order. [Source](https://www.webretailer.com/b/online-marketplaces) | yes | – | – |
| 98 | Aukro | 2.13 million | visits | 7.1 million visits a month (March 2023), assuming 1 in 40 leads to an order. [Source](https://www.webretailer.com/b/online-marketplaces) | yes | – | – |
| 99 | BrickLink | 2.1 million | visits | 7 million visits a month (March 2023), assuming 1 in 40 leads to an order. [Source](https://www.webretailer.com/b/online-marketplaces) | – | yes | – |
| 100 | Zalora | 1.94 million | visits | 6.45 million visits a month (March 2023), assuming 1 in 40 leads to an order. [Source](https://www.webretailer.com/b/online-marketplaces) | yes | – | – |
| | Best Buy (US) | not found | | Not ranked | yes | yes | – |
| | Darn Tough | not found | | Not ranked | yes | yes | yes |
