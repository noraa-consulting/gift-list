// Staying in one piece: W-1 to W-13
import { add, between, button, dialog, dropIt, fields, fill, gate, getIt, heading, heard, home, inDialog, makeByHand, news, order, pause, pick, reads, removeIt, row, saveGift, savesFrom, site, status, text, toAdd, toMake } from './helpers.mjs'

const unsent = p => p.getByText('Not sent yet')
const mine = (p, gift) => dropIt(p, gift).isVisible()
const once = async (list, gift) => { const all = (await list.view()).filter(i => i.name === gift); return all.length === 1 }
// In the middle of the screen, so the “Saving…” message can't get between the two clicks
const twice = async b => { await b.evaluate(e => e.scrollIntoView({ block: 'center' })); await b.dblclick() }
const slow = p => between(p, { POST: async r => { await pause(300); await r.continue() } })
// Every use of what the browser keeps for the page fails, as in some strict settings
const blocked = () => { for (const what of ['localStorage', 'sessionStorage', 'indexedDB', 'caches']) Object.defineProperty(window, what, { get() { throw new DOMException('Access is denied for this document.', 'SecurityError') } }) }

const START = 'Make a free gift list or wish list to share, no sign-up'

export default {
  async 'W-1'(t) {
    const p = await t.visit(site), saved = savesFrom(p), bad = async p => (await heard(p)).filter(s => /couldn’t|went wrong|wasn’t|too many/i.test(s))
    await slow(p); await fill(p, { title: 'Twice' }); await twice(toMake(p)); await toAdd(p).waitFor()
    t.same('one list is made', new Set(saved).size, 1)
    await fill(p, { name: 'Kite' }); await twice(toAdd(p)); await status(p).getByText('Added.').waitFor(); await news(p)
    t.same('one gift is added', await order(p), ['Kite'])
    await home(p); t.same('one list is on the start page', await p.getByRole('listitem').filter({ hasText: 'You made this' }).count(), 1)
    const { list, friend } = await t.family({ maker: false }); await slow(friend)
    await getIt(friend, 'Cups').click(); await twice(inDialog(friend, 'I’ll get it')); await dropIt(friend, 'Cups').waitFor()
    t.same('one is picked', (await list.gift('Cups')).claims.map(c => c.quantity), [1])
    await status(friend).getByText('Saved.').waitFor(); await twice(dropIt(friend, 'Cups')); await getIt(friend, 'Cups').waitFor(); await news(friend)
    await t.check('one change of mind', (await list.gift('Cups')).claims.length === 0 && await getIt(friend, 'Cups').isVisible() && !await dialog(friend).isVisible())
    t.same('and no error is shown', [...await bad(p), ...await bad(friend)], [])
  },

  async 'W-2'(t) {
    const { list, friend } = await t.family({ maker: false }), first = gate(), started = gate()
    await between(friend, { POST: async r => { started.open(); await first; await r.continue() } })
    await pick(friend, 'Kite', { wait: false }); await started; await pick(friend, 'Lamp', { wait: false }); await pause(200); first.open()
    await dropIt(friend, 'Kite').waitFor()
    await t.check('the first is picked', (await list.gift('Kite')).claims.length === 1)
    await t.check('and so is the second, or the page clearly says it wasn’t', async () => await mine(friend, 'Lamp') || (await heard(friend)).some(s => /wasn’t|couldn’t|try again/i.test(s)), { within: 3000 })
  },

  async 'W-3'(t) {
    // A slow server may have the change already, or not yet. Either way, nobody has heard back when the page is reloaded.
    for (const [name, arrives] of [['before it arrives', false], ['before the answer comes back', true]]) {
      const { list, maker, friend } = await t.family()
      for (const [what, p, act, shows, there] of [['a new gift', maker, () => fill(maker, { name: 'Globe' }).then(() => toAdd(maker).click()), () => row(maker, 'Globe').count(), () => once(list, 'Globe')], ['a pick', friend, () => pick(friend, 'Kite', { wait: false }), () => dropIt(friend, 'Kite').count(), async () => (await list.gift('Kite')).claims.length === 1]]) {
        const got = gate(), left = gate(); let slow = true
        await between(p, { POST: async r => { if (!slow) return r.continue(); if (arrives) await r.fetch(); got.open(); await left; await r.abort().catch(() => {}) } })
        await act(); await got; slow = false; await p.reload({ waitUntil: 'commit' }); left.open() // the first try is lost for good
        await t.check(`${what}, reloaded ${name}: it’s there once`, async () => await shows() === 1)
        await t.check(`${what}, reloaded ${name}: it goes by itself, once`, async () => await there() && await unsent(p).count() === 0 && await shows() === 1)
      }
    }
  },

  async 'W-4'(t) {
    const p = await t.visit(site), where = async (name, title, there) => t.check(`${name} shows the right page and tab title`, async () => await p.title() === title && await there.isVisible())
    await makeByHand(p, { title: 'Back and forth' }); await p.getByRole('link', { name: 'For nerds' }).click()
    const nerds = heading(p, 'For nerds'), list = toAdd(p), start = toMake(p); await nerds.waitFor()
    await p.goBack(); await where('back once', 'Back and forth', list); await p.goBack(); await where('back twice', START, start)
    t.same('the list isn’t made twice', await p.getByRole('listitem').filter({ hasText: 'You made this' }).count(), 1)
    await p.goForward(); await where('forward once', 'Back and forth', list); await p.goForward(); await where('forward twice', 'How we built a gift list we can’t read: encryption, signed logs and no accounts', nerds)
    await p.goBack(); await list.waitFor(); await add(p, { name: 'Kite' }); await removeIt(p, 'Kite').click(); await dialog(p).waitFor(); await p.goBack(); await where('back with a dialog open', START, start)
    await t.check('no dialog is left behind', async () => await dialog(p).count() === 0)
    await p.goForward(); await row(p, 'Kite').waitFor(); await t.check('nor when going forward again', !await dialog(p).isVisible())
    await button(p, 'Close this list').click(); await inDialog(p, 'Close it').click(); await start.waitFor()
    await p.goBack(); await t.check('going back to a closed list says it’s closed', () => heading(p, 'This list has been closed').isVisible())
  },

  async 'W-5'(t) {
    const { list, maker: one } = await t.family({ friend: false }), two = await t.tab(one.context()); await two.goto(one.url()); await toAdd(two).waitFor()
    await one.context().setOffline(true)
    for (const [p, name] of [[one, 'Globe'], [two, 'Drum']]) { await fill(p, { name }); await toAdd(p).click(); await row(p, name).getByText('Not sent yet').waitFor() }
    await one.context().setOffline(false)
    await t.check('both gifts arrive, once each', async () => await once(list, 'Globe') && await once(list, 'Drum'))
    await Promise.all([news(one), news(two)])
    await t.check('both tabs show the same list, with nothing marked as not sent', async () => { const [a, b] = await Promise.all([order(one), order(two)]); return a.length === 6 && a.join() === b.join() && await unsent(one).count() + await unsent(two).count() === 0 && !await reads(one, 'not sent yet') && !await reads(two, 'not sent yet') })
  },

  async 'W-6'(t) {
    const { list, maker, friend } = await t.family(), name = dialog(friend).getByLabel('Your name (optional)')
    await getIt(friend, 'Cups').click(); await inDialog(friend, 'One more').click(); await name.fill(''); await name.pressSequentially('Mar')
    await fill(maker, { url: 'https://shop.example/x', price: '$8' }); await maker.getByLabel(fields.name).fill(''); await maker.getByLabel(fields.name).pressSequentially('Half a na')
    for (const p of [friend, maker]) await p.keyboard.press('ArrowLeft')
    const place = p => p.evaluate(() => { const e = document.activeElement; return [e.name, e.value, e.selectionStart, Math.round(scrollY), document.querySelector('dialog output')?.textContent] }), before = [await place(friend), await place(maker)]
    await list.pick('Kite', 'Sam'); await list.owner.saveItem({ name: 'Marker', url: '', price: '', quantity: 1, exact: false, added: 1 }); await Promise.all([news(friend), news(maker)]) // `added: 1` puts it last, so it moves nothing
    await Promise.all([row(friend, 'Marker').waitFor(), row(maker, 'Marker').waitFor()])
    t.same('neither loses what they typed, or their place', [await place(friend), await place(maker)], before)
    await t.check('the new pick shows behind the friend’s dialog', async () => /Sam is getting this/.test(await row(friend, 'Kite').innerText()) && await dialog(friend).isVisible())
    await inDialog(friend, 'I’ll get it').click(); await t.check('and the friend can carry on', async () => /You’re getting 2/.test(await text(row(friend, 'Cups'))))
  },

  async 'W-7'(t) {
    const day = 86_400_000, clock = ms => `{ const now = Date.now; Date.now = () => now() + ${ms} }`, wrong = ms => ({ setup: { content: clock(ms) } })
    const { list, maker: ahead, friend: right } = await t.family({ maker: wrong(day) }), behind = await t.visit(list.own, wrong(-day)); await row(behind, 'Lamp').waitFor()
    for (const [i, [p, other]] of [[ahead, behind], [behind, ahead], [ahead, behind], [behind, ahead]].entries()) {
      const price = `$${i + 1}`; await row(p, 'Lamp').getByRole('button', { name: 'Change Lamp' }).click(); await fill(p, { price }); await saveGift(p).click(); await status(p).getByText('Saved.').waitFor()
      await Promise.all([news(other), news(right)])
      await t.check(`change ${i + 1}, by the device a day ${p === ahead ? 'ahead' : 'behind'}, is the one that counts`, async () => (await Promise.all([p, other, right].map(async x => (await text(row(x, 'Lamp'))).includes(`${price} `)))).every(Boolean))
    }
    const early = await t.visit(list.friends, wrong(-day)), late = await t.visit(list.friends, wrong(day))
    for (const [p, gift, name] of [[early, 'Kite', 'behind'], [late, 'Teapot', 'ahead']]) {
      await getIt(p, gift).click(); await pick(right, gift); await inDialog(p, 'I’ll get it').click()
      await t.check(`a friend whose clock is ${name} can’t jump the queue`, async () => /got to this first/.test(await text(row(p, gift))))
      await news(right); await t.check(`and the one who was first keeps it (${name})`, async () => /You’re getting this/.test(await text(row(right, gift))) && !/Are you still/.test(await text(row(right, gift))))
      await button(p, `No, I’m not getting ${gift}`).click(); await t.check(`and can change their mind (${name})`, async () => (await list.gift(gift)).claims.length === 1)
    }
  },

  async 'W-8'(t) {
    const { list, friend } = await t.family({ maker: false }); let lose = true, lost = 0
    await between(friend, { POST: async r => { if (!lose) return r.continue(); await r.fetch(); lost++; await r.abort() } })
    await pick(friend, 'Kite'); await row(friend, 'Kite').getByText('Not sent yet').waitFor()
    await t.check('the server has it, though its answer was lost', lost > 0 && (await list.gift('Kite')).claims.length === 1)
    lose = false; await news(friend)
    await t.check('“Not sent yet” goes away by itself', async () => await unsent(friend).count() === 0 && await mine(friend, 'Kite') && !await reads(friend, 'not sent yet'))
    t.same('it’s picked once', (await list.gift('Kite')).claims.length, 1)
    await t.check('and nobody is told someone else beat them to it', !(await heard(friend)).some(s => /else got to|newer one|wasn’t/.test(s)))
  },

  async 'W-9'(t) {
    const p = await t.visit(site, { setup: blocked }); await fill(p, { title: 'Nothing is kept' }); await toMake(p).click()
    await t.check('the maker can edit their list, or is told why it can’t be made here', async () => await toAdd(p).isVisible() || (new URL(p.url()).hash === '' && /can’t|couldn’t/i.test(await status(p).innerText())), { within: 4000 })
    if (await toAdd(p).isVisible()) await t.check('and is told to save their own link, because this browser won’t remember it', async () => /browser (won’t|can’t) remember/i.test(await text(p.locator('#app'))))
  },

  async 'W-10'(t) {
    const { friend } = await t.family({ maker: false, friend: { setup: blocked } }), warned = async () => /(won’t|can’t|not) remember/i.test(await text(friend.locator('#app')))
    await getIt(friend, 'Kite').click(); const before = await warned()
    await inDialog(friend, 'I’ll get it').click(); await dropIt(friend, 'Kite').waitFor()
    await friend.reload(); await row(friend, 'Kite').waitFor()
    await t.check('after a reload they can still change their mind, or they were warned first', before || await mine(friend, 'Kite'))
  },

  async 'W-11'(t) {
    const { list, friend } = await t.family({ maker: false })
    await friend.evaluate(() => { Storage.prototype.setItem = () => { throw new DOMException('The quota has been exceeded.', 'QuotaExceededError') } })
    await pick(friend, 'Kite'); await t.check('with storage full, a pick made online is saved', async () => (await list.gift('Kite')).claims.length === 1 && await unsent(friend).count() === 0)
    await status(friend).getByText('Saved.').waitFor(); await friend.context().setOffline(true); await pick(friend, 'Lamp', { wait: false })
    await t.check('without internet, it says plainly that the next one wasn’t', async () => /couldn’t save/i.test(await status(friend).innerText()))
    await t.check('and nothing claims to be kept on the device', !(await heard(friend)).some(s => /saved on this device/i.test(s)) && !await mine(friend, 'Lamp') && await unsent(friend).count() === 0)
  },

  async 'W-12'(t) {
    const { list, friend } = await t.family({ maker: false }), hold = gate(); let first = true
    await between(friend, { POST: async r => { const refuse = first; first = false; await hold; if (refuse) await r.fulfill({ status: 400, json: { error: 'no' } }); else await r.continue() } })
    await pick(friend, 'Kite', { wait: false }); await pick(friend, 'Lamp', { wait: false }); hold.open(); await dropIt(friend, 'Lamp').waitFor()
    await t.check('the second is saved', (await list.gift('Lamp')).claims.length === 1 && (await list.gift('Kite')).claims.length === 0)
    await t.check('and the page still says the first wasn’t', async () => /wasn’t saved/.test(await status(friend).innerText()))
  },

  async 'W-13'(t) {
    const { list, maker } = await t.family({ friend: false, maker: { relays: true } }), hold = gate(); let now = 'gone', held = 0
    const answer = async r => { if (now === 'held') { held++; await hold; return r.abort() } return now === 'gone' ? r.abort() : r.continue() }
    await between(maker, { GET: answer, POST: answer })
    await fill(maker, { name: 'Scarf' }); await toAdd(maker).click(); await row(maker, 'Scarf').locator('.unsent').waitFor()
    now = 'held'; await maker.evaluate(() => { location.hash = '' })
    await t.check('the start page says something isn’t sent yet', () => maker.getByText('Has changes that aren’t sent yet').isVisible()); await t.check('and is trying', () => held > 0)
    now = 'back'; await maker.evaluate(() => { dispatchEvent(new Event('online')) }); hold.open() // the connection is back before that try has failed
    await t.check('it’s sent once the connection is back', async () => !!await list.gift('Scarf'))
    await t.check('and the start page stops saying so', async () => await maker.getByText('Has changes that aren’t sent yet').count() === 0)
  },
}
