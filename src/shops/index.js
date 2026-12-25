// The shops we know something special about. Links from any other shop still work, using general rules.
//
// To add one, write a file like target.js, list it here, write its examples in test/shops/ and run `npm run shops`.
// That makes public/shops.js, the one file the page loads, and lets the page contact the shop (in public/_headers).
// Only `name` and `owns` are required:
//   name         what people call the shop
//   owns(host)   is this web address theirs?
//   open(url)    the real product link, if this one wraps another
//   title(parts) the words of the gift's name, from the pieces of the link's path. Leave it out if the general rules do well
//   picture(url) the address of the product's picture, or ''
//   pictureTip   what to tell people when a link from this shop doesn't lead to a picture
//   pictureHost  where those pictures live. A list if there are several
//   anonymous    true if that place lets pictures be asked for without cookies (it sends access-control-allow-origin)
//
// Prices are never in a link, so they only come from shops that let a web page ask them about a product. Those have:
//   ask(url)     asks the shop, and gives back { name, picture, price } or null. See shopify.js, and asPrice in price.js
//   askHost      the address it asks. A list if there are several
// Asking only ever happens on the list maker's own device, when they add a gift. It must never go through our server.
// If a shop gives no name, picture or price, its file has to say which, and why: “// No price: …”. See CLAUDE.md.
// In the order of docs/shops.md, then the shops that aren't ranked.
import pinduoduo from './pinduoduo.js'
import douyin from './douyin.js'
import taobao from './taobao.js'
import tmall from './tmall.js'
import kuaishou from './kuaishou.js'
import amazon from './amazon.js'
import shopee from './shopee.js'
import jd from './jd.js'
import wildberries from './wildberries.js'
import tiktokshop from './tiktokshop.js'
import temu from './temu.js'
import ozon from './ozon.js'
import mercadolibre from './mercadolibre.js'
import walmart from './walmart.js'
import coupang from './coupang.js'
import ebay from './ebay.js'
import meesho from './meesho.js'
import trendyol from './trendyol.js'
import vinted from './vinted.js'
import etsy from './etsy.js'
import zalando from './zalando.js'
import rakuten from './rakuten.js'
import aliexpress from './aliexpress.js'
import hepsiburada from './hepsiburada.js'
import lazada from './lazada.js'
import allegro from './allegro.js'
import flipkart from './flipkart.js'
import target from './target.js'
import mercari from './mercari.js'
import wayfair from './wayfair.js'
import tokopedia from './tokopedia.js'
import asos from './asos.js'
import jumia from './jumia.js'
import myntra from './myntra.js'
import poshmark from './poshmark.js'
import bol from './bol.js'
import kaufland from './kaufland.js'
import otto from './otto.js'
import falabella from './falabella.js'
import emag from './emag.js'
import casasbahia from './casasbahia.js'
import discogs from './discogs.js'
import zozotown from './zozotown.js'
import americanas from './americanas.js'
import decathlon from './decathlon.js'
import marktplaats from './marktplaats.js'
import gmarket from './gmarket.js'
import manomano from './manomano.js'
import fnac from './fnac.js'
import cdiscount from './cdiscount.js'
import extra from './extra.js'
import stockx from './stockx.js'
import n11 from './n11.js'
import bandcamp from './bandcamp.js'
import farfetch from './farfetch.js'
import kroger from './kroger.js'
import laredoute from './laredoute.js'
import overstock from './overstock.js'
import blibli from './blibli.js'
import netshoes from './netshoes.js'
import dafiti from './dafiti.js'
import houzz from './houzz.js'
import fruugo from './fruugo.js'
import trademe from './trademe.js'
import lamoda from './lamoda.js'
import barnesandnoble from './barnesandnoble.js'
import wish from './wish.js'
import newegg from './newegg.js'
import therealreal from './therealreal.js'
import yahooshopping from './yahooshopping.js'
import reverb from './reverb.js'
import bestbuyca from './bestbuyca.js'
import gunbroker from './gunbroker.js'
import noon from './noon.js'
import abebooks from './abebooks.js'
import joom from './joom.js'
import tiki from './tiki.js'
import goat from './goat.js'
import takealot from './takealot.js'
import snapdeal from './snapdeal.js'
import qoo10 from './qoo10.js'
import tradera from './tradera.js'
import darty from './darty.js'
import g2a from './g2a.js'
import conforama from './conforama.js'
import worten from './worten.js'
import ricardo from './ricardo.js'
import grailed from './grailed.js'
import pontofrio from './pontofrio.js'
import shopgoodwill from './shopgoodwill.js'
import sears from './sears.js'
import digitec from './digitec.js'
import vestiaire from './vestiaire.js'
import firstdibs from './firstdibs.js'
import depop from './depop.js'
import theiconic from './theiconic.js'
import desertcart from './desertcart.js'
import aukro from './aukro.js'
import bricklink from './bricklink.js'
import zalora from './zalora.js'
import bestbuy from './bestbuy.js'
import darntough from './darntough.js'

export const shops = [
  pinduoduo, douyin, taobao, tmall, kuaishou, amazon, shopee, jd, wildberries, tiktokshop,
  temu, ozon, mercadolibre, walmart, coupang, ebay, meesho, trendyol, vinted, etsy,
  zalando, rakuten, aliexpress, hepsiburada, lazada, allegro, flipkart, target, mercari, wayfair,
  tokopedia, asos, jumia, myntra, poshmark, bol, kaufland, otto, falabella, emag,
  casasbahia, discogs, zozotown, americanas, decathlon, marktplaats, gmarket, manomano, fnac, cdiscount,
  extra, stockx, n11, bandcamp, farfetch, kroger, laredoute, overstock, blibli, netshoes,
  dafiti, houzz, fruugo, trademe, lamoda, barnesandnoble, wish, newegg, therealreal, yahooshopping,
  reverb, bestbuyca, gunbroker, noon, abebooks, joom, tiki, goat, takealot, snapdeal,
  qoo10, tradera, darty, g2a, conforama, worten, ricardo, grailed, pontofrio, shopgoodwill,
  sears, digitec, vestiaire, firstdibs, depop, theiconic, desertcart, aukro, bricklink, zalora,
  bestbuy, darntough,
]
