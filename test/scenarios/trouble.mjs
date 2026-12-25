// When things go wrong: R1 to R8. (R2 and R3 are covered by test/browser.mjs and test/server.mjs.)
import { readFileSync } from 'node:fs'
import { generateSecretKey } from '../../public/vendor/sign.js'
import { editLink, listLink, readLink } from '../../public/secret.js'
import { add, answered, between, button, copied, dropIt, getIt, heading, heard, makeList, news, openPart, pick, reads, row, saves, second, site, text, toAdd } from './helpers.mjs'

const doubt = p => p.getByText('Something about this list doesn’t add up')

export default {
  async 'R1-1'(t) {
    const { list, friend } = await t.family({ maker: false })
    await between(friend, { POST: r => r.fulfill({ status: 429, json: { error: 'slow down' } }) })
    await pick(friend, 'Kite'); await row(friend, 'Kite').getByText('Not sent yet').waitFor(); await answered(friend)
    const told = (await heard(friend)).filter(s => !/Saving/.test(s)).join(' ')
    await t.check('it says too many changes were made at once', /too many/i.test(told))
    await t.check('and never tells someone who’s online to get online', !/online|internet|can’t connect/i.test(told))
    await friend.unroute(saves); await news(friend)
    await t.check('it’s sent once saves are allowed again', async () => (await list.gift('Kite')).claims.length === 1 && await row(friend, 'Kite').getByText('Not sent yet').count() === 0)
  },

  async 'R4-1'(t) {
    const { friend } = await t.family({ maker: false, friend: { relays: true } }), banner = () => friend.getByText(/We can’t connect right now|Our site can’t be reached/).first().isVisible()
    await friend.route(saves, r => r.abort(), { times: 1 })
    await friend.evaluate(() => { dispatchEvent(new Event('online')) })
    await t.check('one failed check is noticed', banner)
    await news(friend); await t.check('and the next one works', async () => !await banner())
    t.same('no relay was contacted', friend.context().met, 0)
  },

  async 'R4-2'(t) {
    const list = await makeList({ title: 'Never opened here', gifts: [{ name: 'Kite' }] }), p = await t.visit(site, { worker: true })
    await p.evaluate(() => navigator.serviceWorker.ready); await p.goto('about:blank')
    await p.context().setOffline(true); await p.goto(`${site}/${list.friends}`)
    await t.check('without internet, it says it can’t open the list right now', () => heading(p, 'Can’t open the list right now').isVisible())
    await t.check('and what to do', async () => await reads(p, 'Check your internet connection') && await button(p, 'Try again').isVisible())
    await t.check('it doesn’t say the link is wrong', !/incomplete|missing|can’t be found|doesn’t open/.test(await text(p.locator('#app > .head'))))
    await p.context().setOffline(false); await button(p, 'Try again').click()
    await t.check('once it’s back, “Try again” opens the list', async () => await heading(p, 'Never opened here').isVisible() && await getIt(p, 'Kite').isVisible())
  },

  async 'R5-1'(t) {
    const { list } = await t.family({ maker: false, friend: false }), there = await t.visit(second + list.own, { copying: true }); await toAdd(there).waitFor()
    await add(there, { name: 'Globe' })
    await t.check('a list can be changed at the second address', () => row(there, 'Globe').isVisible())
    const here = await t.visit(list.friends)
    await t.check('and the gift shows at the main one', () => row(here, 'Globe').isVisible())
    const friends = await copied(t, there, 'Copy link for friends and family'), own = await copied(t, there, 'Copy my own link')
    const mailed = new URL(await there.getByRole('link', { name: 'Email it to myself' }).getAttribute('href')).searchParams.get('body').match(/https?:\/\/\S+/g)
    const opens = async link => { const p = await t.visit(link); await row(p, 'Globe').waitFor(); return await toAdd(p).isVisible() ? 'to change' : 'to pick from' }
    t.same('the friends link copied there works', await opens(friends), 'to pick from')
    t.same('the own link copied there works', await opens(own), 'to change')
    await t.check('and so does every link in the email', mailed.length > 0 && (await Promise.all(mailed.map(opens))).every(s => s === 'to change'))
  },

  async 'R6-1'(t) {
    const title = 'Party 🎈 א', { list, maker } = await t.family({ title, friend: false }); await list.pick('Kite', 'Marguerite'); await news(maker)
    await openPart(maker, 'Save a copy of this list as a file')
    const [file] = await Promise.all([maker.waitForEvent('download'), button(maker, 'Save a copy').click()]), name = file.suggestedFilename(), path = await file.path(), inside = readFileSync(path, 'utf8')
    await t.check(`the file has a sensible name ending in .giftlist`, /^Party[\p{L} ]*\.giftlist$/u.test(name))
    await t.check('it holds the friends link, and never the maker’s own', inside.includes(list.friends) && !inside.includes(list.own.slice(6)) && !inside.includes('edit'))
    await t.check('or any gift or name that can be read', !['Kite', 'Cups', 'Teapot', 'shop.example', 'Marguerite', 'Party'].some(w => inside.includes(w)))
    const other = await t.visit(site); await openPart(other, 'Already have a list?')
    await other.getByLabel('Open a saved copy').setInputFiles({ name, mimeType: 'application/json', buffer: Buffer.from(inside) })
    await t.check('it opens in another browser, as a friend would see it', async () => await heading(other, title).isVisible() && await getIt(other, 'Lamp').isVisible() && /Marguerite is getting this/.test(await text(row(other, 'Kite'))) && !await toAdd(other).isVisible())
  },

  async 'R7-1'(t) {
    const list = await makeList({ title: 'Real list' }), at = (n, s = list.friends) => { const i = n < 0 ? s.length + n : n; return s.slice(0, i) + (s[i] === 'A' ? 'B' : 'A') + s.slice(i + 1) }
    const never = listLink(await readLink(editLink(generateSecretKey()))), p = await t.visit(site)
    for (const [name, link] of [['a link with its end cut off', list.friends.slice(0, -12)], ['a letter changed at the start', at(6)], ['a letter changed near the end', at(-5)], ['a list that never existed', never]]) {
      await p.goto('about:blank'); await p.goto(`${site}/${link}`)
      await t.check(`${name}: a plain message says to ask for the link again`, async () => /link/i.test(await text(p.locator('#app > .head'))) && await reads(p, 'Ask for it to be sent again'))
      await t.check(`${name}: there’s a way to make a list, and the foot of the page`, async () => await p.locator('.start').getByRole('link', { name: 'Make a gift list' }).isVisible() && await p.getByText('How this site works').isVisible() && !await reads(p, 'Opening the list'))
    }
  },

  async 'R8-1'(t) {
    const { list, friend } = await t.family({ maker: false }), kite = (await list.gift('Kite')).id
    await pick(friend, 'Kite'); await dropIt(friend, 'Kite').waitFor(); await list.sealed(); await news(friend)
    const other = await t.visit(list.friends); await row(other, 'Kite').waitFor()
    await t.check('an untouched list has no warning', !await doubt(friend).isVisible() && !await doubt(other).isVisible() && !!kite)
    // Changes the server's answer on its way to one browser.
    const alter = (p, how) => between(p, { GET: async r => { const res = await r.fetch(), a = await res.json(); how(a); await r.fulfill({ response: res, json: a }) } })
    await alter(friend, a => { const i = a.events.findIndex(e => list.uncover(e)?.kind === 37574); if (i < 0) throw new Error('The pick wasn’t in the answer'); a.events.splice(i, 1); a.places.splice(i, 1) })
    await alter(other, a => { for (const all of [a.events, a.places]) [all[1], all[2]] = [all[2], all[1]] })
    await Promise.all([news(friend), news(other)])
    for (const [name, p] of [['a pick the server signed for goes missing', friend], ['the order is changed', other]]) await t.check(`when ${name}, the page says something doesn’t add up, and to check before buying`, async () => await doubt(p).isVisible() && /before you buy/.test(await doubt(p).innerText()))
  },
}
