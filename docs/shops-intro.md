# The top 100 online marketplaces, and what we can get from each

`npm run shops` makes this page from `docs/shops.json`, `docs/shops-intro.md` and each shop's examples in `test/shops/`.

**Most of these order counts are estimates.** Few shops publish how many orders they get. The basis says how far to trust each one:
- **reported**: from the shop's own numbers. Three are scaled up from part of a year, or count items instead of orders, and say so.
- **sales**: money taken, divided by an average order that we assumed, unless it says the average was reported. Good for the rough position, not the exact one. The average for Chinese shops is a guess, and it decides their order at the top.
- **visits**: website visits, with 1 in 40 assumed to end in an order. This is the weakest. The visits are from March 2023, and they leave out apps, so shops that people mostly use through an app are ranked too low. Rakuten, Flipkart, Lazada and AliExpress are likely among them.

The same shop can also have very different sales in different sources. Shops that have closed or no longer sell to the public were left out where we knew. SHEIN isn't here because we found no figure for it that could be compared.

**Name** comes from the words in the link, or from the shop. **Picture** and **Price** say whether we can get them for at least some links. A price only comes from shops that let a web page ask them about a product. Most don't, and we don't get around that, because lookups happen on the list maker's own device and never on our server.
