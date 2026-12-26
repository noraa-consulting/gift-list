// Using a list: F1 to F7
import { button, changeIt, dialog, dropIt, fill, getIt, heard, home, inDialog, news, paste, pause, pick, reads, row, saveGift, savesFrom, status, submit, text } from './helpers.mjs'

const theirName = p => dialog(p).getByLabel('Your name (optional)')
const confirm = p => inDialog(p, 'I’ll get it').click()
const says = (p, gift, words) => async () => words.test(await text(row(p, gift)))

export default {
  async 'F1-1'(t) {
    const pasted = 'https://boutique.example/théière-bleue?utm_source=mail&gclid=Ab-1_2&q=a%20b+c#détails', page = { contentType: 'text/html', body: '<title>A made-up shop</title>' }
    const { maker, friend } = await t.family({ gifts: [], maker: { copying: true }, friend: { shops: { 'boutique.example': page } } })
    await fill(maker, { name: 'Teapot' }); await paste(t, maker, 'url', pasted); await submit(maker); await news(friend)
    const link = row(friend, 'Teapot').getByRole('link', { name: 'Teapot' }); await link.waitFor()
    t.same('the link is exactly what was pasted', await link.getAttribute('href'), pasted)
    const [shop, asked] = await Promise.all([friend.context().waitForEvent('page'), friend.context().waitForEvent('request', r => r.url().startsWith('https://boutique.example/')), link.click()])
    await shop.waitForLoadState()
    await t.check('it opens in a new tab', friend.url().includes('#list-') && shop.url() === new URL(pasted).href)
    await t.check('and the shop isn’t told which page it came from', !('referer' in await asked.allHeaders()) && await shop.evaluate(() => document.referrer === '' && window.opener === null))
  },

  async 'F2-1'(t) {
    const { list, friend: lena } = await t.family({ maker: false }), other = await t.visit(list.friends), saved = savesFrom(lena)
    await getIt(lena, 'Kite').click(); await theirName(lena).fill('Lena'); await inDialog(lena, 'Cancel').click(); await dialog(lena).waitFor({ state: 'hidden' })
    await getIt(lena, 'Kite').click(); await dialog(lena).waitFor(); await lena.keyboard.press('Escape'); await dialog(lena).waitFor({ state: 'hidden' })
    await news(lena); await t.check('leaving with Cancel or Escape picks nothing', saved.length === 0 && await getIt(lena, 'Kite').isVisible())
    await pick(lena, 'Kite', { who: 'Lena' }); await news(other)
    await t.check('Lena sees “You’re getting this”', says(lena, 'Kite', /You’re getting this/))
    await t.check('someone else sees “Lena is getting this”', says(other, 'Kite', /Lena is getting this/))
    await t.check('and can’t pick it', await row(other, 'Kite').getByRole('button').count() === 0)
    await getIt(lena, 'Lamp').click()
    t.same('her name is already filled in for the next gift', await theirName(lena).inputValue(), 'Lena')
    await theirName(lena).fill(''); await confirm(lena); await dropIt(lena, 'Lamp').waitFor(); await news(other)
    await t.check('with the name cleared, it says “Someone is getting this”', says(other, 'Lamp', /Someone is getting this/))
  },

  async 'F2-2'(t) {
    const { list, friend } = await t.family({ maker: false }), [other, third] = await Promise.all([t.visit(list.friends), t.visit(list.friends)]), many = p => dialog(p).getByLabel('How many', { exact: true })
    const fewer = p => inDialog(p, 'One fewer'), more = p => inDialog(p, 'One more')
    await getIt(friend, 'Cups').click()
    await t.check('the count can’t go below 1', await many(friend).innerText() === '1' && await fewer(friend).isDisabled())
    for (let i = 0; i < 3; i++) await more(friend).click()
    await t.check('or above what’s needed', await many(friend).innerText() === '4' && await more(friend).isDisabled())
    await fewer(friend).click(); await confirm(friend); await dropIt(friend, 'Cups').waitFor(); await Promise.all([news(other), news(third)])
    for (const [who, p] of [['the one who picked 3', friend], ['the other friend', other]]) await t.check(`${who} sees “1 of 4 still needed”`, says(p, 'Cups', /1 of 4 still needed/))
    await t.check('before the last one, 4 gifts are still needed', () => reads(other, '4 of 4 gifts still needed'))
    await getIt(other, 'Cups').click()
    await t.check('with 1 left, there’s no way to ask for more', async () => await dialog(other).isVisible() && (await more(other).count() === 0 || await more(other).isDisabled()))
    await confirm(other); await dropIt(other, 'Cups').waitFor(); await news(third)
    await t.check('once the last is picked, nobody else is offered it', async () => await getIt(third, 'Cups').count() === 0 && await getIt(third, 'Kite').isVisible())
    for (const [who, p] of [['the one who picked it', other], ['someone else', third]]) await t.check(`and the number at the top drops by one for ${who}`, () => reads(p, '3 of 4 gifts still needed'))
  },

  async 'F3-1'(t) {
    const { list, friend } = await t.family({ maker: false }), other = await t.visit(list.friends)
    await pick(friend, 'Kite', { who: 'Lena' }); await friend.reload()
    await dropIt(friend, 'Kite').click(); await getIt(friend, 'Kite').waitFor(); await news(other)
    await t.check('it becomes free for someone else', () => getIt(other, 'Kite').isVisible())
    await pick(other, 'Kite', { who: 'Sam' }); await news(friend)
    await t.check('the first friend sees it’s taken', says(friend, 'Kite', /Sam is getting this/))
    await t.check('and isn’t told off for changing their mind', !/first|still getting/i.test(await text(row(friend, 'Kite'))) && !(await heard(friend)).some(s => /got to/.test(s)))
  },

  async 'F4-1'(t) {
    const { list, friend } = await t.family({ maker: false }), other = await t.visit(list.friends)
    const clash = async gift => { for (const p of [friend, other]) await getIt(p, gift).click(); await confirm(friend); await dropIt(friend, gift).waitFor(); await confirm(other) }
    const has = async gift => (await list.gift(gift)).claims.filter(c => c.secured).length, asks = gift => says(other, gift, /got to this first.*Are you still getting it\?/i)
    await clash('Lamp')
    await t.check('the later one is told someone got there first, and asked what they want to do', asks('Lamp'))
    t.same('exactly one person has it', await has('Lamp'), 1)
    await button(other, 'Yes, I still am getting Lamp').click(); await t.check('“Yes” is accepted', says(other, 'Lamp', /You’re getting this/))
    await other.reload(); await row(other, 'Lamp').waitFor()
    await t.check('and isn’t asked again after a reload', !/Are you still/.test(await text(row(other, 'Lamp'))))
    await clash('Kite'); await t.check('the same happens with another gift', asks('Kite'))
    await button(other, 'No, I’m not getting Kite').click()
    await t.check('“No” drops their pick', async () => /^Kite.*Someone is getting this/.test(await text(row(other, 'Kite'))) && (await list.gift('Kite')).claims.length === 1)
    t.same('and the first friend still has it', await has('Kite'), 1)
  },

  async 'F4-2'(t) {
    const { list, friend } = await t.family({ maker: false }), later = await t.visit(list.friends)
    await getIt(later, 'Cups').click(); for (let i = 0; i < 2; i++) await inDialog(later, 'One more').click()
    await pick(friend, 'Cups', { many: 2 }); await confirm(later)
    await t.check('the gift says 2 were still needed, and they asked for 3', says(later, 'Cups', /Only 2 more were needed, and you picked 3/))
    await t.check('and no message says they got nothing', async () => { const all = (await heard(later)).filter(s => !/Saving/.test(s)); return all.length > 0 && !all.some(s => /Someone else got to this first/.test(s)) }, { within: 1500 })
    t.same('2 of them are theirs', (await list.gift('Cups')).claims.map(c => c.secured), [2, 2])
  },

  async 'F5-1'(t) {
    const { maker, friend } = await t.family()
    await pick(friend, 'Kite'); await friend.goto('about:blank')
    await changeIt(maker, 'Kite').click(); await fill(maker, { name: 'Bicycle', price: '$900' }); await saveGift(maker).click(); await status(maker).getByText('Saved.').waitFor()
    await friend.goBack(); await row(friend, 'Bicycle').waitFor()
    if (!await t.check('the friend is told the gift they picked has changed, and asked to check it', async () => /chang.*check|check.*chang/is.test(await text(row(friend, 'Bicycle'))), { within: 1500 })) return // nothing to answer yet
    await row(friend, 'Bicycle').getByRole('button', { name: /still|ok|checked|yes/i }).first().click(); await friend.reload(); await row(friend, 'Bicycle').waitFor()
    await t.check('once they have, they aren’t asked again', !/chang/i.test(await text(row(friend, 'Bicycle'))))
  },

  async 'F6-1'(t) {
    const { list, maker, friend: lena } = await t.family(), other = await t.visit(list.friends), stop = gift => button(lena, `Stop holding this: ${gift}`)
    await getIt(other, 'Kite').waitFor() // open, so it hears the news
    const page = () => maker.locator('#gifts').evaluate(e => e.innerHTML), before = await page()
    await getIt(lena, 'Kite').click(); await theirName(lena).fill('Lena'); await inDialog(lena, 'Hold it for 3 days').click(); await stop('Kite').waitFor(); await news(other)
    await t.check('Lena sees until when', says(lena, 'Kite', /You’re holding this until \w+day/))
    await t.check('someone else sees who and until when', says(other, 'Kite', /Lena is holding this until \w+day/))
    await t.check('and can’t pick it', await row(other, 'Kite').getByRole('button').count() === 0)
    await t.check('but it still counts as needed', () => reads(other, '4 of 4 gifts still needed'))
    await getIt(lena, 'Cups').click(); await inDialog(lena, 'One more').click(); await inDialog(lena, 'Hold it for 3 days').click(); await stop('Cups').waitFor(); await news(other); await row(other, 'Cups').getByText(/Lena is holding/).waitFor()
    await getIt(other, 'Cups').click(); await inDialog(other, 'One more').click()
    await t.check('others can only take the Cups she isn’t holding', await inDialog(other, 'One more').isDisabled()); await inDialog(other, 'Cancel').click()
    await stop('Cups').click(); await getIt(lena, 'Cups').waitFor(); await t.check('until she stops holding them', async () => (await list.gift('Cups')).free === 4)
    await news(maker); t.same('the maker’s page never changes', await page(), before)
    await button(lena, 'I’ve got it: Kite').click(); await dropIt(lena, 'Kite').waitFor(); await news(other)
    await t.check('once she’s got it, it’s picked', says(other, 'Kite', /Lena is getting this/))
    await maker.getByRole('switch', { name: 'Show who’s getting what' }).check(); await news(maker); await t.check('the maker can choose to see it', says(maker, 'Kite', /Lena is getting this/))
  },

  async 'F6-2'(t) {
    const { list, friend } = await t.family({ maker: false }), other = await t.visit(list.friends), kite = await list.gift('Kite')
    await getIt(other, 'Kite').waitFor() // open, so it hears the news
    // The friend's own hold, but one that ends in a few seconds
    await friend.evaluate(async itemId => { const { openList } = await import('/store.js'), { readLink, toBytes } = await import('/secret.js'), info = await readLink(location.hash.slice(1)); const me = JSON.parse(localStorage.getItem(`gift:me:${info.listId}`) ?? 'null'); const l = await openList(info, { guestKey: toBytes(me) }); await l.load(); await l.hold({ itemId, name: 'Lena', until: Math.floor(Date.now() / 1000) + 5 }) }, kite.id)
    await news(other); await t.check('it’s on hold', says(other, 'Kite', /Lena is holding this/))
    await pause(5500); await Promise.all([news(other), news(friend)])
    await t.check('then someone else can pick it, without reloading', () => getIt(other, 'Kite').isVisible())
    await t.check('and the first is told their hold has ended', says(friend, 'Kite', /Your hold has ended/))
    await pick(other, 'Kite', { who: 'Sam' }); await news(friend)
    await t.check('once it’s picked, nobody is told it’s free', async () => { const now = await text(row(friend, 'Kite')); return /Sam is getting this/.test(now) && !/hold has ended/.test(now) })
  },

  async 'F6-3'(t) {
    const { list, friend } = await t.family({ maker: false }), other = await t.visit(list.friends), hold = async (p, gift) => { await getIt(p, gift).click(); await inDialog(p, 'Hold it for 3 days').click() }
    await getIt(other, 'Kite').waitFor() // open, so it hears the news
    await getIt(friend, 'Lamp').click(); await getIt(other, 'Lamp').click()
    await inDialog(friend, 'Hold it for 3 days').click(); await button(friend, 'Stop holding this: Lamp').waitFor(); await inDialog(other, 'Hold it for 3 days').click()
    await t.check('only one hold counts, and the other friend is told', says(other, 'Lamp', /Someone else got to this first/))
    await button(other, 'OK, I won’t get it: Lamp').click(); await t.check('and can let it go', async () => (await list.gift('Lamp')).holds.length === 1)
    await hold(friend, 'Kite'); await button(friend, 'Stop holding this: Kite').waitFor(); await list.pick('Kite', 'Ben'); await news(friend)
    await t.check('whoever is getting it comes first, and the holder is told', says(friend, 'Kite', /Someone else got to this first.*don’t buy it.*Ben is getting this/))
    await hold(friend, 'Teapot'); await button(friend, 'Stop holding this: Teapot').waitFor(); await list.owner.removeItem(await list.gift('Teapot')); await news(friend)
    await t.check('and told when a gift they hold is taken off the list', says(friend, 'Teapot', /This was taken off the list/))
  },

  async 'F7-1'(t) {
    const [{ list: a, friend }, { list: b }] = await Promise.all([t.family({ maker: false, title: 'Robin’s list' }), t.family({ maker: false, friend: false, title: 'Ola’s list' })])
    const hold = async gift => { await getIt(friend, gift).click(); await inDialog(friend, 'Hold it for 3 days').click(); await button(friend, `Stop holding this: ${gift}`).waitFor(); await status(friend).getByText('Saved.').waitFor() }
    const open = async link => { await friend.evaluate(l => { location.hash = l }, link); await getIt(friend, 'Cups').waitFor() }, under = title => friend.locator('.shop-for').filter({ has: friend.getByRole('heading', { name: title }) }), got = gift => button(friend, `I’ve got it: ${gift}`)
    await hold('Kite'); await open(b.friends); await hold('Lamp'); await hold('Teapot'); await home(friend)
    await friend.getByRole('link', { name: 'Your shopping list' }).click(); await got('Kite').waitFor()
    t.same('each gift is under its own list, and nothing else is there', [await under('Robin’s list').getByRole('heading', { level: 3 }).allTextContents(), (await under('Ola’s list').getByRole('heading', { level: 3 }).allTextContents()).sort()], [['Kite'], ['Lamp', 'Teapot']])
    await t.check('and it says how many there are to buy', () => reads(friend, '3 gifts to buy'))
    await got('Kite').click(); await dropIt(friend, 'Kite').waitFor(); await t.check('what’s been got is picked, for everyone on that list', async () => (await a.gift('Kite')).claims.length === 1 && (await b.gift('Kite')).claims.length === 0)
    await dropIt(friend, 'Kite').click(); await t.check('a slip can be undone', async () => (await a.gift('Kite')).claims.length === 0)
    await got('Lamp').click(); await t.check('the other list gets its own', async () => (await b.gift('Lamp')).claims.length === 1)
    await b.pick('Teapot', 'Ben'); await news(friend)
    await t.check('and they’re told when someone else got one', async () => /Someone else got to this first.*Ben is getting this/.test(await text(under('Ola’s list'))))
  },
}
