// Privacy: P1 and P5. (P3 is part of M3-1, C1-2 and R6-1. P4 is covered by test/browser.mjs.)
import { createServer, connect } from 'node:net'
import { toHex } from '../../public/record.js'
import { readLink, toText } from '../../public/secret.js'
import { add, button, copied, heading, home, inDialog, makeByHand, news, openPart, pick, picture, row, site, toMake, watched } from './helpers.mjs'

export default {
  async 'P1-1'(t) {
    // Stands between both browsers and the server, and keeps every byte the browsers send.
    const sent = [], notes = [], line = createServer(from => { const mine = []; sent.push(mine); const to = connect(new URL(site).port, 'localhost'); from.on('data', d => mine.push(d)); from.pipe(to).pipe(from); for (const s of [from, to]) s.on('error', () => { from.destroy(); to.destroy() }) }).listen(new URL(watched).port)
    try {
      const words = { title: 'Zanzibar fortnight', note: 'Mostly percussion', gift: 'Purple ukulele', price: '$73.19', link: 'https://shop.example/strings-9917', who: 'Marguerite' }
      const listen = p => p.on('websocket', w => w.on('framesent', f => notes.push(String(f.payload))))
      const maker = await t.person({ copying: true }); listen(maker); await maker.goto(watched)
      await makeByHand(maker, { title: words.title, note: words.note }); await add(maker, { url: words.link, name: words.gift, price: words.price })
      const own = new URL(await copied(t, maker, 'Copy my own link')).hash, friends = new URL(maker.url()).hash, info = await readLink(own)
      const friend = await t.person(); listen(friend); await friend.goto(`${watched}/${friends}`); await row(friend, words.gift).waitFor()
      await pick(friend, words.gift, { who: words.who })
      const again = await t.person(); listen(again); await again.goto(`${watched}/${own}`); await row(again, words.gift).waitFor(); await news(again)
      await openPart(maker, 'Save a copy of this list as a file'); await Promise.all([maker.waitForEvent('download'), button(maker, 'Save a copy').click()])
      await openPart(maker, 'Close this list'); await button(maker, 'Close this list').click(); await inDialog(maker, 'Close it').click(); await toMake(maker).waitFor()
      await news(friend); await heading(friend, 'This list has been closed').waitFor()

      let all = [...sent.map(m => Buffer.concat(m).toString('latin1')), ...notes].join('\n')
      all += (all.match(/[\w+/-]{16,}/g) ?? []).map(s => { const b = Buffer.from(s, 'base64url'); return b.toString('latin1') + b.toString('utf8') }).join('\n') // in case something is only dressed up
      const found = s => [s, encodeURIComponent(s), JSON.stringify(s).slice(1, -1)].some(x => all.includes(x))
      await t.check('the search itself works: it finds the list’s public id', found(info.listId) && /GET \/app\.js/.test(all) && notes.length > 0)
      const raw = b => Buffer.from(b).toString('latin1'), secret = { 'the maker’s own link': [own.slice(6), raw(info.ownerKey), toHex(info.ownerKey)], 'the friends link': [friends.slice(6), toText(info.reading), raw(info.reading), toHex(info.reading), friends.slice(-20)] }
      for (const [name, forms] of Object.entries(secret)) t.same(`the secret part of ${name} is never sent`, forms.filter(found).length, 0)
      t.same('nor any name, gift, price, note or shop link', Object.keys(words).filter(k => found(words[k])), [])
    } finally { line.close() }
  },

  // Runs last, because it also reports what every other scenario tried to contact.
  async 'P1-2'(t) {
    const shops = { 'm.media-amazon.com': picture }, gifts = [{ name: 'Kettle', url: 'https://www.amazon.com/Kettle/dp/B000000001' }, { name: 'Lego', url: 'https://www.target.com/p/lego/-/A-12345678' }, { name: 'Mug', url: 'https://shop.example/mug' }]
    const { maker, friend } = await t.family({ gifts, maker: { shops }, friend: { shops } })
    for (const p of [maker, friend]) {
      await row(p, 'Kettle').locator('img').waitFor(); await openPart(p, 'How this site works'); await p.getByRole('link', { name: 'For nerds' }).click(); await heading(p, 'For nerds').waitFor(); await home(p)
      t.same(`only the shop with pictures is asked, for its own gift, on the ${p === maker ? 'maker’s' : 'friend’s'} pages`, [...new Set(p.context().asked)], ['https://m.media-amazon.com/images/P/B000000001.01._SCLZZZZZZZ_.jpg'])
    }
    t.same('in every scenario that ran, no page tried to reach any other address, or a relay while our server works', t.strays(), [])
  },
}
