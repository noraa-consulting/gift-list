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
| 24 | Hepsiburada | 87.5 million | reported | 87.5 million orders in 2025. [Source](https://www.financialcontent.com/article/gnwcq-2026-2-26-hepsiburada-announces-fourth-quarter-and-full-year-2025-financial-results) | yes | yes | yes |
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
| 61 | Dafiti | 6.61 million | visits | 22.03 million visits a month (March 2023), assuming 1 in 40 leads to an order. [Source](https://www.webretailer.com/b/online-marketplaces) | yes | yes | yes |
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

# The next busiest shops

These are in the order of how popular each website is, not how much it sells, because most shops don't publish that. The number is the site's place in [Tranco](https://tranco-list.eu), a public list of the world's most popular websites made for research: the middle one of its daily places in the 30 days to 24 December 2026. We looked up nearly 1,000 well-known shops, so a busy one we didn't think of could be missing. For a company with several addresses, it's the best one's place. The number is for the whole website, so companies such as Microsoft and Apple are high for more than their shops.

**At times** means the shop has answered us, but often refuses. Then the name still comes from the link.

| Shop | Website | Place | Name | Picture | Price |
|---|---|---|---|---|---|
| Microsoft | microsoft.com | 9 | yes | yes | yes |
| Apple | apple.com | 11 | yes | yes | – |
| Samsung | samsung.com | 123 | yes | yes | – |
| HP | hp.com | 290 | yes | – | – |
| Dell | dell.com | 366 | yes | – | – |
| Alibaba | alibaba.com | 401 | yes | – | – |
| Xiaomi | mi.com | 426 | yes | – | – |
| SHEIN | shein.com | 480 | yes | – | – |
| PlayStation | playstation.com | 528 | yes | – | – |
| IKEA | ikea.com, ikea.fr | 639 | yes | – | – |
| Nike | nike.com | 662 | yes | yes | yes |
| ASUS | asus.com | 715 | yes | – | – |
| Home Depot | homedepot.com, homedepot.ca, homedepot.com.mx | 757 | yes | yes | yes |
| Lenovo | lenovo.com | 767 | yes | – | – |
| Nintendo | nintendo.com | 855 | yes | – | – |
| H&M | hm.com | 959 | – | – | – |
| Lowe’s | lowes.com | 961 | yes | – | – |
| Costco | costco.com, costco.ca | 983 | yes | – | – |
| Kohl’s | kohls.com | 1,046 | yes | – | – |
| Garmin | garmin.com | 1,072 | – | yes | – |
| Skroutz | skroutz.gr | 1,119 | yes | – | – |
| Argos | argos.co.uk | 1,273 | – | – | – |
| Media Expert | mediaexpert.pl | 1,356 | yes | – | – |
| Action | action.com | 1,412 | yes | – | – |
| Leroy Merlin | leroymerlin.es, leroymerlin.fr, leroymerlin.it, leroymerlin.pl, leroymerlin.com.br, leroymerlin.ru | 1,477 | yes | – | – |
| 1mg | 1mg.com | 1,523 | yes | – | – |
| DNS | dns-shop.ru | 1,994 | yes | – | – |
| Logitech | logitech.com, logitechg.com | 2,006 | yes | – | – |
| Sony | sony.com | 2,008 | yes | – | – |
| LEGO | lego.com | 2,097 | yes | – | – |
| Xbox | xbox.com | 2,271 | yes | yes | yes |
| Sonos | sonos.com | 2,527 | yes | – | – |
| Audible | audible.com | 2,541 | yes | – | – |
| Uniqlo | uniqlo.com | 2,692 | yes | – | – |
| Oura | ouraring.com, oura.com | 2,817 | yes | yes | yes |
| iHerb | iherb.com | 2,943 | yes | – | – |
| Redbubble | redbubble.com | 3,059 | yes | – | – |
| Walgreens | walgreens.com | 3,222 | yes | yes | yes |
| adidas | adidas.com | 3,257 | yes | – | – |
| Zara | zara.com | 3,322 | yes | – | – |
| Macy’s | macys.com | 3,342 | yes | – | – |
| TCGplayer | tcgplayer.com | 3,424 | yes | yes | – |
| TeePublic | teepublic.com | 3,524 | yes | – | – |
| Sam’s Club | samsclub.com | 3,546 | yes | – | – |
| Razer | razer.com | 3,638 | yes | – | – |
| Magazine Luiza | magazineluiza.com.br | 3,684 | yes | – | – |
| Gap | gap.com | 3,702 | – | – | – |
| Tesco | tesco.com | 3,788 | – | – | – |
| MSI | msi.com | 3,807 | yes | – | – |
| CVS | cvs.com | 3,989 | yes | at times | at times |
| Chewy | chewy.com | 3,995 | yes | – | – |
| Next | next.co.uk | 4,080 | – | – | – |
| Victoria’s Secret | victoriassecret.com | 4,169 | yes | – | – |
| PChome | pchome.com.tw | 4,174 | – | – | – |
| Dick’s Sporting Goods | dickssportinggoods.com | 4,184 | yes | – | – |
| Michaels | michaels.com | 4,296 | yes | – | – |
| Belkin | belkin.com | 4,461 | yes | – | – |
| GameStop | gamestop.com | 4,515 | yes | – | – |
| Nespresso | nespresso.com | 4,516 | yes | – | – |
| Nordstrom | nordstrom.com | 4,555 | yes | – | – |
| Vistaprint | vistaprint.com | 4,574 | yes | – | – |
| REI | rei.com | 4,579 | yes | – | – |
| Sephora | sephora.com, sephora.fr, sephora.com.br | 4,648 | yes | – | – |
| Rozetka | rozetka.com.ua | 4,669 | yes | – | – |
| John Lewis | johnlewis.com | 4,686 | yes | – | – |
| YesStyle | yesstyle.com | 4,702 | yes | – | – |
| momo購物網 | momoshop.com.tw | 4,733 | – | – | – |
| DJI | dji.com | 4,806 | yes | yes | yes |
| Marks & Spencer | marksandspencer.com | 4,847 | yes | – | – |
| Shutterfly | shutterfly.com | 4,848 | yes | – | – |
| Lululemon | lululemon.com | 4,893 | yes | – | – |
| Blinkit | blinkit.com | 4,934 | yes | yes | – |
| El Corte Inglés | elcorteingles.es | 4,934 | yes | – | – |
| Fanatics | fanatics.com | 5,044 | yes | – | – |
| Zappos | zappos.com | 5,051 | yes | – | – |
| DHgate | dhgate.com | 5,140 | yes | – | – |
| Louis Vuitton | louisvuitton.com | 5,206 | yes | – | – |
| Bookshop.org | bookshop.org | 5,259 | yes | yes | – |
| Sainsbury’s | sainsburys.co.uk | 5,304 | yes | – | – |
| Dyson | dyson.com | 5,341 | yes | – | – |
| Swarovski | swarovski.com | 5,379 | yes | – | – |
| Boots | boots.com | 5,415 | yes | – | – |
| Zazzle | zazzle.com | 5,443 | yes | yes | yes |
| Yodobashi | yodobashi.com | 5,476 | – | – | – |
| Sweetwater | sweetwater.com | 5,514 | yes | – | – |
| Skechers | skechers.com | 5,522 | yes | yes | – |
| Tradeinn | tradeinn.com | 5,558 | yes | yes | – |
| Canadian Tire | canadiantire.ca | 5,568 | yes | – | – |
| Ulta Beauty | ulta.com | 5,614 | yes | yes | – |
| Canon | canon.com | 5,636 | yes | – | – |
| iFixit | ifixit.com | 5,638 | yes | yes | yes |
| B&Q | diy.com | 5,652 | yes | at times | at times |
| Tractor Supply | tractorsupply.com | 5,664 | yes | – | – |
| Harbor Freight | harborfreight.com | 5,671 | yes | – | – |
| MediaMarkt | mediamarkt.de, mediamarkt.nl, mediamarkt.es, mediamarkt.com.tr | 5,699 | yes | – | – |
| Acer | acer.com | 5,718 | yes | – | – |
| Alza | alza.cz, alza.sk | 5,720 | yes | – | – |
| Empik | empik.com | 5,813 | yes | – | – |
| WebstaurantStore | webstaurantstore.com | 5,818 | yes | – | – |
| Menards | menards.com | 5,835 | yes | – | – |
| ThriftBooks | thriftbooks.com | 5,852 | yes | – | – |
| Carrefour | carrefour.fr, carrefour.es, carrefour.com.br | 5,895 | yes | – | – |
| Liverpool | liverpool.com.mx | 5,916 | yes | yes | – |
| DigiKey | digikey.com | 5,958 | yes | – | – |
| Boozt | boozt.com | 6,090 | yes | – | – |
| AJIO | ajio.com | 6,146 | yes | – | – |
| Scholastic | scholastic.com | 6,161 | yes | yes | – |
| Lidl | lidl.com, lidl.de | 6,186 | yes | yes | yes |
| Currys | currys.co.uk | 6,232 | yes | – | – |
| Coppel | coppel.com | 6,271 | yes | yes | – |
| PUMA | puma.com | 6,285 | yes | yes | yes |
| O'Reilly Auto Parts | oreillyauto.com | 6,381 | yes | – | – |
| Hobby Lobby | hobbylobby.com | 6,389 | yes | – | – |
| Smyths Toys | smythstoys.com | 6,400 | yes | – | – |
| Academy | academy.com | 6,406 | yes | – | – |
| Bunnings | bunnings.com.au | 6,473 | yes | – | – |
| REVOLVE | revolve.com | 6,495 | yes | yes | yes |
| Michael Kors | michaelkors.com | 6,498 | yes | – | – |
| Stylevana | stylevana.com | 6,558 | yes | – | – |
| Bambu Lab | bambulab.com | 6,672 | yes | – | – |
| Grainger | grainger.com | 6,687 | yes | – | – |
| Very | very.co.uk | 6,719 | yes | – | – |
| B&H | bhphotovideo.com | 6,800 | yes | – | – |
| Stradivarius | stradivarius.com | 6,809 | yes | – | – |
| Dunelm | dunelm.com | 6,817 | yes | yes | – |
| KaBuM! | kabum.com.br | 6,829 | yes | – | – |
| E.Leclerc | e.leclerc | 6,840 | yes | yes | yes |
| Uline | uline.com | 6,926 | yes | – | – |
| Kmart | kmart.com.au | 6,937 | yes | – | – |
| Chanel | chanel.com | 6,940 | yes | – | – |
| Hot Topic | hottopic.com | 6,995 | yes | yes | – |
| bigbasket | bigbasket.com | 7,111 | yes | – | – |
| dm | dm.de | 7,145 | yes | – | – |
| WHOOP | whoop.com | 7,212 | yes | – | – |
| Kiabi | kiabi.com | 7,270 | yes | – | – |
| Mango | mango.com | 7,270 | yes | – | – |
| Hornbach | hornbach.de | 7,271 | yes | – | – |
| Primark | primark.com | 7,324 | yes | yes | – |
| Thế Giới Di Động | thegioididong.com | 7,326 | yes | – | – |
| Bed Bath & Beyond | bedbathandbeyond.com | 7,328 | yes | – | – |
| Auchan | auchan.fr | 7,329 | yes | – | – |
| GoPro | gopro.com | 7,380 | yes | – | – |
| CafePress | cafepress.com | 7,384 | yes | – | – |
| Roborock | us.roborock.com | 7,411 | yes | yes | yes |
| BigBadToyStore | bigbadtoystore.com | 7,434 | yes | – | – |
| Anker | anker.com | 7,445 | yes | – | – |
| The Range | therange.co.uk | 7,474 | yes | – | – |
| Boulanger | boulanger.com | 7,493 | – | – | – |
| Dior | dior.com | 7,493 | yes | yes | – |
| O Boticário | boticario.com.br | 7,531 | yes | – | – |
| Mattel | mattel.com | 7,534 | yes | yes | yes |
| BUT | but.fr | 7,559 | yes | – | – |
| FirstCry | firstcry.com | 7,637 | yes | yes | – |
| Vatan Bilgisayar | vatanbilgisayar.com | 7,737 | yes | – | – |
| RTV Euro AGD | euro.com.pl | 7,876 | yes | – | – |
| Adafruit | adafruit.com | 7,926 | – | yes | – |
| Office Depot | officedepot.com | 7,943 | yes | yes | yes |
| Croma | croma.com | 7,987 | yes | yes | yes |
| Nitori | nitori-net.jp | 8,048 | – | yes | – |
| Nykaa Fashion | nykaafashion.com | 8,148 | yes | – | – |
| Mouser | mouser.com | 8,159 | yes | – | – |
| bonprix | bonprix.de | 8,265 | yes | – | – |
| Showroomprivé | showroomprive.com | 8,281 | – | – | – |
| CellphoneS | cellphones.com.vn | 8,362 | yes | – | – |
| AutoZone | autozone.com | 8,375 | yes | – | – |
| Bose | bose.com | 8,383 | yes | – | yes |
| Comfy | comfy.ua | 8,383 | yes | – | – |
| Lider | lider.cl | 8,413 | yes | – | – |
| eufy | eufy.com | 8,470 | yes | – | – |
| Gucci | gucci.com | 8,473 | yes | – | – |
| Staples | staples.com | 8,482 | yes | – | – |
| Sodimac | sodimac.cl | 8,587 | yes | – | – |
| Intimissimi | intimissimi.com | 8,694 | yes | yes | – |
| MUJI | muji.com | 8,707 | yes | yes | yes |
| Banggood | banggood.com | 8,733 | yes | – | – |
| Reliance Digital | reliancedigital.in | 8,782 | yes | – | – |
| Tanishq | tanishq.co.in | 8,782 | yes | – | – |
| Corsair | corsair.com | 8,977 | yes | yes | yes |
| PetSmart | petsmart.com | 9,246 | yes | – | – |
| Patagonia | patagonia.com | 9,294 | yes | – | – |
| Ripley | ripley.cl | 9,378 | yes | – | – |
| Sleep Number | sleepnumber.com | 9,405 | yes | – | – |
| Matalan | matalan.co.uk | 9,495 | yes | – | – |
| М.Видео | mvideo.ru | 9,556 | yes | – | – |
| Whole Foods Market | wholefoodsmarket.com | 10,329 | yes | – | – |
| Vertbaudet | vertbaudet.fr | 10,343 | yes | – | – |
| Musinsa | musinsa.com | 10,469 | – | – | – |
| Thomann | thomann.de | 10,471 | yes | – | – |
| Datart | datart.cz | 10,508 | yes | – | – |
| Nordstrom Rack | nordstromrack.com | 10,556 | yes | – | – |
| Ace Hardware | acehardware.com | 10,616 | – | – | – |
| Abercrombie & Fitch | abercrombie.com | 10,713 | yes | – | – |
| Alkosto | alkosto.com | 10,741 | yes | yes | – |
| Asda | asda.com | 10,761 | yes | – | – |
| Neiman Marcus | neimanmarcus.com | 10,830 | yes | – | – |
| Hermès | hermes.com | 10,917 | yes | – | – |
| Cricut | cricut.com | 10,931 | yes | – | – |
| Anthropologie | anthropologie.com | 10,968 | yes | – | – |
| Pottery Barn | potterybarn.com | 11,140 | yes | – | – |
| Urban Outfitters | urbanoutfitters.com | 11,141 | yes | – | – |
| Bass Pro Shops | basspro.com | 11,268 | yes | – | – |
| L.L.Bean | llbean.com | 11,301 | yes | – | – |
| Droga Raia | drogaraia.com.br | 11,329 | yes | yes | yes |
| ASICS | asics.com | 11,440 | yes | – | – |
| Levi’s | levi.com | 11,443 | yes | – | – |
| L’Occitane | loccitane.com | 11,465 | yes | yes | – |
| ABOUT YOU | aboutyou.com, aboutyou.de | 11,524 | yes | – | – |
| Fashion Nova | fashionnova.com | 11,567 | yes | – | – |
| Coach | coach.com | 11,704 | yes | – | – |
| American Eagle | ae.com | 11,742 | yes | – | – |
| Vijay Sales | vijaysales.com | 11,777 | yes | – | – |
| SteelSeries | steelseries.com | 11,791 | yes | – | – |
| Under Armour | underarmour.com | 11,804 | yes | – | – |
| Hollister | hollisterco.com | 11,913 | yes | – | – |
| Drogasil | drogasil.com.br | 12,024 | yes | yes | yes |
| Books-A-Million | booksamillion.com | 12,033 | yes | – | – |
| OBI | obi.de | 12,056 | yes | – | – |
| Threadless | threadless.com | 12,067 | yes | – | – |
| On | on.com | 12,093 | yes | – | – |
| boAt | boat-lifestyle.com | 12,103 | yes | yes | yes |
| Indigo | indigo.ca | 12,121 | yes | yes | yes |
| Ray-Ban | ray-ban.com | 12,197 | yes | – | – |
| Cabela’s | cabelas.com | 12,240 | yes | – | – |
| Coles | coles.com.au | 12,394 | yes | – | – |
| Screwfix | screwfix.com | 12,411 | yes | – | – |
| Waterstones | waterstones.com | 12,542 | yes | – | – |
| JBL | jbl.com | 12,623 | yes | – | – |
| Lands’ End | landsend.com | 12,640 | yes | – | – |
| The North Face | thenorthface.com | 12,681 | yes | – | – |
| Alo Yoga | aloyoga.com | 12,716 | yes | yes | yes |
| SSENSE | ssense.com | 12,743 | yes | – | – |
| Publix | publix.com | 12,810 | yes | – | – |
| Prusa | prusa3d.com | 12,935 | yes | – | – |
| Crate & Barrel | crateandbarrel.com | 12,987 | yes | – | – |
| SparkFun | sparkfun.com | 12,991 | yes | – | – |
| Bath & Body Works | bathandbodyworks.com | 13,125 | yes | – | – |
| Coolblue | coolblue.nl | 13,129 | yes | – | – |
| OnePlus | oneplus.com | 13,206 | yes | – | – |
| Albert Heijn | ah.nl | 13,254 | yes | – | – |
| Boot Barn | bootbarn.com | 13,258 | yes | – | – |
| Snapfish | snapfish.com | 13,297 | yes | – | – |
| Saks Fifth Avenue | saksfifthavenue.com | 13,307 | yes | – | – |
| LOFT | loft.com | 13,325 | yes | – | – |
| Pandora | pandora.net | 13,435 | yes | – | – |
| RockAuto | rockauto.com | 13,436 | – | – | – |
| Ralph Lauren | ralphlauren.com | 13,453 | yes | – | – |
| Cotton On | cottonon.com | 13,574 | yes | yes | – |
| Woolworths | woolworths.com.au | 13,586 | yes | – | – |
| Petco | petco.com | 13,635 | yes | – | – |
| Shopbop | shopbop.com | 13,635 | yes | – | – |
| Christianbook | christianbook.com | 13,651 | yes | yes | – |
| Maisons du Monde | maisonsdumonde.com | 13,710 | yes | – | – |
| Bloomingdale’s | bloomingdales.com | 13,736 | yes | – | – |
| Williams Sonoma | williams-sonoma.com | 13,796 | yes | – | – |
| Sports Direct | sportsdirect.com | 13,811 | yes | yes | – |
| Детский мир | detmir.ru | 13,832 | – | – | – |
| Ashley | ashleyfurniture.com | 13,835 | yes | – | – |
| Waitrose | waitrose.com | 13,863 | yes | yes | – |
| Birkenstock | birkenstock.com | 13,887 | yes | – | – |
| UGG | ugg.com | 13,936 | yes | – | – |
| Funko | funko.com | 13,958 | yes | – | – |
| YOOX | yoox.com | 13,980 | – | – | – |
| Aritzia | aritzia.com | 14,178 | yes | – | – |
| Debenhams | debenhams.com | 14,242 | yes | – | – |
| Disney Store | disneystore.com | 14,300 | yes | yes | – |
| Halfords | halfords.com | 14,378 | yes | – | – |
| Bic Camera | biccamera.com | 14,458 | – | – | – |
| Free People | freepeople.com | 14,474 | yes | – | – |
| Charles Tyrwhitt | charlestyrwhitt.com | 14,485 | yes | – | – |
| HOKA | hoka.com | 14,540 | yes | – | – |
| Tommy Hilfiger | tommy.com | 14,552 | yes | – | – |
| Makro South Africa | makro.co.za | 14,573 | yes | – | – |
| Guitar Center | guitarcenter.com | 14,682 | yes | – | – |
| LightInTheBox | lightinthebox.com | 14,704 | yes | – | – |
| Net-a-Porter | net-a-porter.com | 14,707 | yes | – | – |
| Feltrinelli | lafeltrinelli.it | 14,732 | yes | yes | – |
| PcComponentes | pccomponentes.com | 14,749 | yes | – | – |
| Talbots | talbots.com | 14,862 | yes | – | – |
| Oakley | oakley.com | 14,863 | – | – | – |
| HEMA | hema.nl, hema.com | 14,880 | yes | – | – |
| Centauro | centauro.com.br | 14,964 | yes | – | – |
| BIG W | bigw.com.au | 15,117 | yes | – | – |
| Converse | converse.com | 15,130 | yes | – | – |
| Casa del Libro | casadellibro.com | 15,205 | yes | yes | yes |
| H-E-B | heb.com | 15,268 | yes | – | – |
| Điện máy XANH | dienmayxanh.com | 15,279 | yes | – | – |
| BJ’s | bjs.com | 15,286 | yes | – | – |
| Deichmann | deichmann.com | 15,367 | yes | – | – |
| Vans | vans.com | 15,384 | yes | – | – |
| Cultura | cultura.com | 15,449 | yes | – | – |
| Епіцентр | epicentrk.ua | 15,484 | yes | – | – |
| Withings | withings.com | 15,493 | yes | yes | yes |
| Natura | natura.com.br | 15,513 | yes | yes | yes |
| Minted | minted.com | 15,593 | yes | – | – |
| Lush | lush.com | 15,763 | yes | – | – |
| JB Hi-Fi | jbhifi.com.au | 15,789 | yes | yes | yes |
| toom | toom.de | 15,826 | yes | – | – |
| Gymshark | gymshark.com | 15,862 | yes | yes | yes |
| River Island | riverisland.com | 15,970 | yes | – | – |
| Nykaa | nykaa.com | 15,997 | yes | – | – |
| Breuninger | breuninger.com | 16,023 | yes | – | – |
| Nothing | nothing.tech | 16,087 | yes | yes | yes |
| Quince | quince.com | 16,103 | yes | – | – |
| NFL Shop | nflshop.com | 16,104 | yes | – | – |
| 11번가 | 11st.co.kr | 16,114 | – | – | – |
| Powell’s Books | powells.com | 16,158 | yes | – | – |
| Safeway | safeway.com | 16,158 | yes | yes | yes |
| Trek | trekbikes.com | 16,215 | yes | – | – |
| Meijer | meijer.com | 16,346 | yes | – | – |
| J.Crew | jcrew.com | 16,368 | yes | – | – |
| Pull&Bear | pullandbear.com | 16,389 | yes | – | – |
| XXXLutz | xxxlutz.de | 16,577 | yes | – | – |
| Lane Bryant | lanebryant.com | 16,636 | yes | yes | – |
| Myer | myer.com.au | 16,647 | yes | – | – |
| Wickes | wickes.co.uk | 16,660 | yes | – | – |
| Frávega | fravega.com | 16,803 | yes | – | – |
| Pokémon Center | pokemoncenter.com | 16,831 | yes | – | – |
| Castorama | castorama.fr, castorama.pl | 16,885 | yes | yes | yes |
| New Look | newlook.com | 16,887 | yes | – | – |
| Intermarché | intermarche.com | 16,904 | yes | – | – |
| Superdrug | superdrug.com | 16,948 | yes | – | – |
| IBS | ibs.it | 17,060 | yes | – | – |
| Mytheresa | mytheresa.com | 17,129 | yes | – | – |
| Prada | prada.com | 17,262 | yes | – | – |
| Sportmaster | sportmaster.ru | 17,313 | – | – | – |
| Altex | altex.ro | 17,337 | yes | yes | yes |
| Wehkamp | wehkamp.nl | 17,339 | yes | – | – |
| Migros | migros.ch | 17,368 | – | – | – |
| Selfridges | selfridges.com | 17,391 | yes | – | – |
| Specialized | specialized.com | 17,449 | yes | – | – |
| GAMMA | gamma.nl | 17,455 | yes | – | – |
| Oriental Trading | orientaltrading.com | 17,497 | yes | – | – |
| Tiffany & Co. | tiffany.com | 17,717 | yes | – | – |
| Primor | primor.eu | 17,834 | yes | – | – |
| Micro Center | microcenter.com | 17,869 | yes | – | – |
| Backcountry | backcountry.com | 17,931 | yes | – | – |
| SSG.COM | ssg.com | 18,030 | – | – | – |
| MediaWorld | mediaworld.it | 18,041 | yes | – | – |
| Lenskart | lenskart.com | 18,106 | yes | yes | yes |
| Ситилинк | citilink.ru | 18,153 | yes | – | – |
| PharmEasy | pharmeasy.in | 18,182 | yes | – | – |
| JioMart | jiomart.com | 18,253 | yes | – | – |
| Foxtrot | foxtrot.com.ua | 18,300 | yes | – | – |
| Bodybuilding.com | bodybuilding.com | 18,324 | yes | yes | yes |
| Peek & Cloppenburg | peek-cloppenburg.de | 18,435 | yes | – | – |
| Card Kingdom | cardkingdom.com | 18,514 | yes | – | – |
| Elgiganten | elgiganten.se, elgiganten.dk | 18,520 | yes | – | – |
| Teknosa | teknosa.com | 18,589 | yes | – | – |
| Foot Locker | footlocker.com | 18,720 | yes | yes | – |
| Sears México | sears.com.mx | 18,906 | yes | – | – |
| World Market | worldmarket.com | 18,941 | yes | – | – |
| Tokmanni | tokmanni.fi | 19,116 | yes | yes | – |
| Boohoo | boohoo.com | 19,214 | yes | yes | – |
| Stanley 1913 | stanley1913.com | 19,320 | yes | yes | yes |
| Unieuro | unieuro.it | 19,370 | yes | – | – |
| Clicks | clicks.co.za | 19,373 | yes | – | – |
| Timberland | timberland.com | 19,435 | yes | – | – |
| Burberry | burberry.com | 19,508 | yes | – | – |
| Paris | paris.cl | 19,512 | yes | – | – |
| DSW | dsw.com | 19,576 | yes | yes | – |
| Weber | weber.com | 19,592 | yes | – | – |
| West Elm | westelm.com | 19,714 | yes | – | – |
| Lookfantastic | lookfantastic.com | 19,895 | yes | – | – |
| Harrods | harrods.com | 19,976 | yes | – | – |
| Brilliant Earth | brilliantearth.com | 20,035 | yes | – | – |
| TerabyteShop | terabyteshop.com.br | 20,153 | yes | – | – |
| Purplle | purplle.com | 20,176 | yes | – | – |
| Druni | druni.es | 20,308 | yes | – | – |
| Apotea | apotea.se | 20,340 | yes | – | – |
| Crutchfield | crutchfield.com | 20,587 | yes | – | – |
| Society6 | society6.com | 20,630 | yes | yes | yes |
| Adorama | adorama.com | 20,640 | – | – | – |
| Creality | creality.com | 20,653 | yes | – | – |
| CASETiFY | casetify.com | 20,817 | yes | yes | – |
| KitchenAid | kitchenaid.com | 21,211 | yes | – | – |
| JD Sports | jdsports.co.uk, jdsports.com | 21,247 | yes | – | – |
| Beats | beatsbydre.com | 21,261 | yes | – | – |
| Musician's Friend | musiciansfriend.com | 21,264 | yes | – | – |
| Conrad | conrad.de | 21,427 | yes | – | – |
| home24 | home24.de | 21,479 | yes | – | – |
| New Balance | newbalance.com | 21,511 | yes | – | – |
| Columbia | columbia.com | 21,596 | yes | – | – |
| Back Market | backmarket.com | 21,810 | yes | – | – |
| CarParts.com | carparts.com | 21,896 | yes | – | – |
| B&M | bmstores.co.uk | 22,004 | yes | – | – |
| Advance Auto Parts | advanceautoparts.com | 22,084 | yes | – | – |
| MLB Shop | mlbshop.com | 22,831 | yes | – | – |
| Tire Rack | tirerack.com | 22,868 | yes | – | – |
| Bershka | bershka.com | 22,875 | yes | – | – |
| CaratLane | caratlane.com | 23,258 | yes | – | – |
| NAPA Auto Parts | napaonline.com | 23,506 | – | – | – |
| Morrisons | morrisons.com | 23,591 | yes | – | – |
| Zoro | zoro.com | 23,847 | yes | – | – |
| Aéropostale | aeropostale.com | 23,919 | yes | – | – |
| Warby Parker | warbyparker.com | 23,944 | yes | yes | yes |
| Galeries Lafayette | galerieslafayette.com | 23,989 | yes | – | – |
| Namshi | namshi.com | 24,171 | yes | – | – |

Fitbit, Fujifilm and Raspberry Pi were left out because they send buyers to other shops, Veepee because only members can see its products, and Torrid because it turned us away and we found no product link to test with.

# Less busy shops that were easy to add

These aren't among the busiest, but they let a web page ask about a product.

| Shop | Website | Place | Name | Picture | Price |
|---|---|---|---|---|---|
| Reebok | reebok.com | 24,433 | yes | yes | yes |
| Vitacost | vitacost.com | 28,774 | yes | yes | yes |
| Forever 21 | forever21.com | 30,701 | yes | yes | yes |
| MAC Cosmetics | maccosmetics.com | 31,119 | yes | yes | yes |
| Steve Madden | stevemadden.com | 32,109 | yes | yes | yes |
| Toys R Us | toysrus.com | 33,380 | yes | yes | yes |
| American Girl | americangirl.com | 33,891 | yes | yes | yes |
| SKIMS | skims.com | 33,961 | yes | yes | yes |
| The Body Shop | thebodyshop.com | 34,129 | yes | yes | yes |
| Eddie Bauer | eddiebauer.com | 34,911 | yes | yes | yes |
| ALDO | aldoshoes.com | 36,734 | yes | yes | yes |
| END. Clothing | endclothing.com | 37,592 | yes | yes | yes |
| Party City | partycity.com | 38,237 | yes | yes | yes |
| Away | awaytravel.com | 38,802 | yes | yes | yes |
| Everlane | everlane.com | 39,932 | yes | yes | yes |
| Fenty Beauty | fentybeauty.com | 43,340 | yes | yes | yes |
| Glossier | glossier.com | 43,775 | yes | yes | yes |
| Sharper Image | sharperimage.com | 44,498 | yes | yes | yes |
| Clinique | clinique.com | 45,208 | yes | yes | yes |
| Mejuri | mejuri.com | 45,454 | yes | yes | yes |
| Dollar Shave Club | dollarshaveclub.com | 45,797 | yes | yes | yes |
| Spanx | spanx.com | 46,998 | yes | yes | yes |
| Life is Good | lifeisgood.com | 48,977 | yes | yes | yes |
| OtterBox | otterbox.com | 49,047 | yes | yes | yes |
| Thursday Boot Company | thursdayboots.com | 50,206 | yes | yes | yes |
| Casper | casper.com | 52,028 | yes | yes | yes |
| BARK | bark.co, barkbox.com | 52,526 | yes | yes | yes |
| Rothy’s | rothys.com | 52,748 | yes | yes | yes |
| Swanson | swansonvitamins.com | 53,130 | yes | yes | yes |
| Dickies | dickies.com | 55,876 | yes | yes | yes |
| Allbirds | allbirds.com | 61,309 | yes | yes | yes |
| Rugs USA | rugsusa.com | 61,853 | yes | yes | yes |
| Alex and Ani | alexandani.com | 64,061 | yes | yes | yes |
| ColourPop | colourpop.com | 65,428 | yes | yes | yes |
| Brooklinen | brooklinen.com | 67,586 | yes | yes | yes |
| BaubleBar | baublebar.com | 78,333 | yes | yes | yes |
| Bonobos | bonobos.com | 78,719 | yes | yes | yes |
| HyperX | hyperx.com | 79,083 | yes | yes | yes |
| Nine West | ninewest.com | 79,791 | yes | yes | yes |
| Therabody | therabody.com | 82,097 | yes | yes | yes |
| Spigen | spigen.com | 87,517 | yes | yes | yes |
| gorjana | gorjana.com | 89,960 | yes | yes | yes |
| Paper Source | papersource.com | 95,601 | yes | yes | yes |
| ThirdLove | thirdlove.com | 96,472 | yes | yes | yes |
| Lodge Cast Iron | lodgecastiron.com | 97,073 | yes | yes | yes |
| Pier 1 | pier1.com | 97,121 | yes | yes | yes |
| Kylie Cosmetics | kyliecosmetics.com | 102,363 | yes | yes | yes |
| Good American | goodamerican.com | 103,246 | yes | yes | yes |
| Parachute | parachutehome.com | 104,656 | yes | yes | yes |
| Bluemercury | bluemercury.com | 108,454 | yes | yes | yes |
| Brookstone | brookstone.com | 111,573 | yes | yes | yes |
| Melissa & Doug | melissaanddoug.com | 115,748 | yes | yes | yes |
| Taylor Stitch | taylorstitch.com | 115,811 | yes | yes | yes |
| Goulet Pens | gouletpens.com | 118,684 | yes | yes | yes |
| BowFlex | bowflex.com | 118,866 | yes | yes | yes |
| Touch of Modern | touchofmodern.com | 119,589 | yes | yes | yes |
| Hyperice | hyperice.com | 124,448 | yes | yes | yes |
| Titan Fitness | titan.fitness | 134,786 | yes | yes | yes |
| Instant Pot | instantpot.com | 136,063 | yes | yes | yes |
| Morphe | morphe.com | 146,180 | yes | yes | yes |
| Liquid Death | liquiddeath.com | 147,802 | yes | yes | yes |
| Primary | primary.com | 150,914 | yes | yes | yes |
| Herschel | herschel.com | 154,737 | yes | yes | yes |
| Cuyana | cuyana.com | 156,772 | yes | yes | yes |
| New York & Company | nyandcompany.com | 165,227 | yes | yes | yes |
| Marine Layer | marinelayer.com | 172,040 | yes | yes | yes |
| Outdoor Voices | outdoorvoices.com | 212,614 | yes | yes | yes |
| Selkie | selkiecollection.com | 225,007 | yes | yes | yes |
| Burrow | burrow.com | 268,108 | yes | yes | yes |
| Southern Tide | southerntide.com | 272,610 | yes | yes | yes |
| tomtoc | tomtoc.com | 297,942 | yes | yes | yes |
| Jelliebend | jelliebend.com | 559,994 | yes | yes | yes |
| MoonSleep | moonsleep.co | 606,678 | yes | yes | yes |
| Supacore | supacore.com | 720,322 | yes | yes | yes |
| TrailCam Pro | trailcampro.com | 1,308,606 | yes | yes | yes |
| Li-ion Wholesale | liionwholesale.com | 1,766,177 | yes | yes | yes |
| M5Shark | m5shark.com | 3,400,980 | yes | yes | yes |
