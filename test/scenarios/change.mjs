// Changing a list: C1 to C10
import { add, answered, between, broken, button, changeIt, choose, dialog, dot, dropIt, family, fields, fill, gate, getIt, heading, heard, home, inDialog, news, openDetails, order, paste, pick, picture, reads, removeIt, row, saveDetails, saveGift, says, site, status, submit, text, toAdd, toMake } from './helpers.mjs'

const value = (p, field) => p.getByLabel(fields[field]).inputValue()
const photo = place => place.locator('img').evaluateAll(all => all.map(i => i.complete && i.naturalWidth > 0))

// The small browser that checks run in always refuses notifications, so this stands in for the browser's part: it allows them when asked, and remembers them.
const notices = () => {
  if (!window.isSecureContext) return // an empty tab, before the site opens
  Object.defineProperty(Notification, 'permission', { get: () => localStorage.asked ? 'granted' : 'default' })
  Notification.requestPermission = async () => { localStorage.asked = Number(localStorage.asked ?? 0) + 1; return 'granted' }
  ServiceWorkerRegistration.prototype.showNotification = async (title, { body }) => { sessionStorage.shown = JSON.stringify([...JSON.parse(sessionStorage.shown ?? '[]'), `${title}: ${body}`]) }
}

export default {
  async 'C11-1'(t) {
    const gifts = [{ name: 'Kite', price: '$30' }, { name: 'Ball', price: '$5' }, { name: 'Drum', price: '' }, { name: 'Sled', price: '$60' }]
    const { list, maker, friend } = await t.family({ gifts }), by = v => friend.getByLabel('Sort by').selectOption(v)
    await by('cheap'); t.same('cheapest first, no price last', await order(friend), ['Ball', 'Kite', 'Sled', 'Drum'])
    await by('az'); t.same('by name', await order(friend), ['Ball', 'Drum', 'Kite', 'Sled'])
    await friend.getByLabel('Lowest price').fill('10'); await friend.getByLabel('Highest price').fill('40')
    t.same('only what’s in the range', await order(friend), ['Kite'])
    await t.check('and it says what’s hidden', () => reads(friend, '3 gifts are hidden by the price range, including 1 without a price.'))
    await button(friend, 'I’m not sure what to get').click()
    await t.check('one is suggested, on its own', async () => await dialog(friend).getByRole('heading', { name: 'Kite' }).isVisible() && !await inDialog(friend, 'Show me another').count())
    await inDialog(friend, 'Close').click()
    t.same('nothing was picked for them', (await list.view()).filter(i => i.claims.length).length, 0)
    await friend.getByLabel('Lowest price').fill('500'); await t.check('an empty range says so', () => reads(friend, 'No gifts in that price range.'))
    await maker.getByLabel('Sort by').selectOption('dear'); t.same('the maker can sort too', await order(maker), ['Sled', 'Kite', 'Ball', 'Drum'])
    await maker.getByLabel('Highest price').fill('10'); t.same('and filter', await order(maker), ['Ball'])
    t.same('the random button is only for buyers', await button(maker, 'I’m not sure what to get').count(), 0)
  },

  async 'C11-2'(t) {
    const gifts = [{ name: 'Kite', price: '$30', quantity: 4 }, { name: 'Ball', price: '$5', quantity: 2 }, { name: 'Drum', price: '', want: 1 }, { name: 'Sled', price: '$60' }] // listed newest first
    const { maker, friend } = await t.family({ gifts })
    const orders = {
      'Most wanted first': ['Drum', 'Kite', 'Ball', 'Sled'], 'Newest first': ['Kite', 'Ball', 'Drum', 'Sled'], 'Oldest first': ['Sled', 'Drum', 'Ball', 'Kite'],
      'Price: low to high': ['Ball', 'Kite', 'Sled', 'Drum'], 'Price: high to low': ['Sled', 'Kite', 'Ball', 'Drum'],
      'Price for all wanted: low to high': ['Ball', 'Sled', 'Kite', 'Drum'], 'Price for all wanted: high to low': ['Kite', 'Sled', 'Ball', 'Drum'],
      'Name: A to Z': ['Ball', 'Drum', 'Kite', 'Sled'], 'Name: Z to A': ['Sled', 'Kite', 'Drum', 'Ball'],
    }
    for (const [who, p] of [['a friend', friend], ['the maker', maker]]) {
      t.same(`${who} is offered every order`, await p.getByLabel('Sort by').locator('option').allTextContents(), Object.keys(orders))
      for (const [label, want] of [...Object.entries(orders), ...Object.entries(orders).slice(0, 1)]) { await p.getByLabel('Sort by').selectOption({ label }); t.same(`${who}: ${label}`, await order(p), want) }
    }
  },

  async 'C11-4'(t) {
    const { friend } = await t.family({ gifts: [{ name: 'Kite' }, { name: 'Ball' }], maker: false }), suggested = () => dialog(friend).getByRole('heading').innerText()
    await button(friend, 'I’m not sure what to get').click()
    const first = await suggested(); await inDialog(friend, 'Show me another').click()
    t.same('another one is shown, in the same box', [first, await suggested()].sort(), ['Ball', 'Kite'])
    await t.check('and the keyboard stays on the button', async () => await friend.evaluate(() => document.activeElement.textContent) === 'Show me another')
    await friend.keyboard.press('Escape'); await t.check('Escape closes it', async () => !await dialog(friend).count())
    await t.check('and nothing was picked', async () => await getIt(friend, 'Kite').isVisible() && await getIt(friend, 'Ball').isVisible())
  },

  async 'C11-3'(t) {
    const gifts = [{ name: 'Kite', price: '$30' }, { name: 'Ball', price: '$5' }]
    const { list, maker, friend } = await t.family({ gifts })
    await pick(friend, 'Kite')
    await friend.getByLabel('Highest price').fill('10'); t.same('what they picked stays, whatever the range', await order(friend), ['Kite', 'Ball'])
    await friend.getByLabel('Highest price').fill(''); await button(friend, 'I’m not sure what to get').click()
    const suggested = () => dialog(friend).getByRole('heading').innerText()
    t.same('the one they picked isn’t suggested', [await suggested(), await inDialog(friend, 'Show me another').count()], ['Ball', 0])
    await inDialog(friend, 'I’m getting this').click(); await inDialog(friend, 'I’ll get it').click()
    await t.check('it can be picked from the box', async () => (await list.view()).every(i => i.claims.length === 1))
    await t.check('and it says so', async () => (await status(friend).innerText()).startsWith('Saved.')) // or that message could cover the next one
    await button(friend, 'I’m not sure what to get').click(); await t.check('with nothing left, it says so', async () => (await status(friend).innerText()).includes('nothing left to pick'))
    await maker.getByLabel('Highest price').fill('10'); await fill(maker, { name: 'Drum', price: '$99' }); await submit(maker)
    await t.check('a gift added outside the range is not hidden', async () => (await order(maker)).includes('Drum') && await maker.getByLabel('Highest price').inputValue() === '')
  },

  async 'C1-1'(t) {
    const { maker, friend } = await t.family(), link = 'https://shop.example/products/blue-bike'
    await fill(maker, { url: link, name: 'Blue bike', price: '$120', many: 3, exact: true }); await submit(maker)
    t.same('the form is empty again', await Promise.all(['url', 'name', 'price', 'many'].map(f => value(maker, f))), ['', '', '', '1'])
    await t.check('and ready for the next gift', () => maker.evaluate(() => document.activeElement.form?.id === 'gift-form'))
    await add(maker, { name: 'Surprise me' })
    await t.check('both show at once for the maker', async () => await row(maker, 'Blue bike').isVisible() && await row(maker, 'Surprise me').isVisible())
    await news(friend); await row(friend, 'Surprise me').waitFor()
    const bike = await text(row(friend, 'Blue bike')), other = await text(row(friend, 'Surprise me'))
    await t.check('a friend sees the price of each, and how many are wanted', /\$120 each/.test(bike) && /Wants 3/.test(bike) && /Wants 1/.test(other))
    await t.check('and the right choice for each', /This exact one/.test(bike) && /Something similar is fine/.test(other) && !/exact/.test(other))
    t.same('and the link', await row(friend, 'Blue bike').getByRole('link').getAttribute('href'), link)
  },

  async 'C1-2'(t) {
    const { list, maker, friend } = await t.family()
    const refused = field => maker.getByLabel(fields[field]).evaluate(e => !e.validity.valid && !!e.validationMessage && document.activeElement === e)
    await fill(maker, { url: 'https://shop.example/1', price: '$5', name: '', many: 1 }); await toAdd(maker).click()
    await t.check('no name: refused, with a reason', () => refused('name'))
    await fill(maker, { name: '   ' }); await toAdd(maker).click()
    await t.check('only spaces: refused, with a reason', async () => /what you’d like/i.test(await status(maker).innerText()))
    await fill(maker, { name: 'Scarf' })
    for (const many of ['0', '100', '1.5']) { await fill(maker, { many }); await toAdd(maker).click(); await t.check(`${many} wanted: refused, with a reason`, () => refused('many')) }
    t.same('nothing typed is lost', await Promise.all(['url', 'name', 'price', 'many'].map(f => value(maker, f))), ['https://shop.example/1', 'Scarf', '$5', '1.5'])
    t.same('and nothing was added', (await list.view()).length, family.length)

    const name = '<b>Hat</b> & "gloves"'; let ran = false
    for (const p of [maker, friend]) p.on('dialog', d => { ran = true; d.dismiss() })
    await add(maker, { name, url: 'javascript:alert(1)', many: 1 }); await news(friend)
    for (const [who, p] of [['the maker', maker], ['a friend', friend]]) {
      await t.check(`${who} sees an odd name exactly as typed`, () => row(p, name).isVisible())
      t.same(`and there’s nothing to click for ${who}`, await row(p, name).locator('a, b:not(.facts b)').count(), 0)
    }
    await t.check('nothing ran', !ran)
  },

  async 'C1-3'(t) {
    const { list, maker } = await t.family({ friend: false }); let hold = gate()
    await between(maker, { POST: async r => { await hold; await r.continue() } })
    await fill(maker, { name: 'Globe', price: '$20' }); await toAdd(maker).click()
    await fill(maker, { name: 'Drum', price: '$30' }); await toAdd(maker).click(); hold.open()
    await row(maker, 'Drum').waitFor(); await t.check('the form is empty once both are saved', async () => await value(maker, 'name') === '')
    hold = gate(); await fill(maker, { name: 'Scarf' }); await toAdd(maker).click(); await fill(maker, { name: 'Half a na' }); hold.open(); await row(maker, 'Scarf').waitFor(); await status(maker).getByText('Added.').waitFor()
    t.same('what was typed meanwhile is still there', await value(maker, 'name'), 'Half a na')
    await add(maker, { name: 'Half a name' })
    t.same('each gift is there once, with its own price', (await list.view()).slice(0, 4).map(i => `${i.name} ${i.price}`), ['Half a name ', 'Scarf ', 'Drum $30', 'Globe $20'])
  },

  async 'C2-1'(t) {
    const { maker } = await t.family({ maker: { copying: true }, friend: false }), note = () => text(maker.locator('#gift-form'))
    const link = 'https://www.target.com/p/lego-city-fire-truck-60374/-/A-12345678', again = async () => { await maker.reload(); await toAdd(maker).waitFor() }
    await paste(t, maker, 'url', link)
    await t.check('pasting a link fills in the name', async () => await value(maker, 'name') === 'Lego city fire truck 60374')
    await t.check('and the page says so', async () => /got this name using the link/.test(await note()))
    await again(); await fill(maker, { name: 'The red one' }); await paste(t, maker, 'url', link); await maker.keyboard.press('Tab')
    await t.check('a name someone typed is never replaced', await value(maker, 'name') === 'The red one')
    await again(); await paste(t, maker, 'url', 'https://www.target.com/p/-/A-12345678')
    await t.check('a link with no words in it: the page asks for a name', async () => /please type one/.test(await note()) && await value(maker, 'name') === '')
    await again(); await paste(t, maker, 'url', `Look at this! ${link}`)
    await t.check('only the link is kept from what a shopping app shares', async () => await value(maker, 'url') === link)
  },

  async 'C2-2'(t) {
    const asked = gate(), first = gate(), late = gate(), sock = says({ product: { title: 'Hiker sock', image: { src: '//cdn.shopify.com/sock.jpg' }, variants: [{ id: 1, price: '24.95', price_currency: 'USD' }] } }), shops = {
      'cdn.shopify.com': picture,
      'darntough.com': async r => { if (r.url().includes('hiker')) { await first; return sock } if (r.url().includes('late')) { asked.open(); await late; return says({ product: { title: 'Late sock', image: { src: '//cdn.shopify.com/late.jpg' }, variants: [{ id: 1, price: '99.00', price_currency: 'USD' }] } }) } return { status: 500, headers: { 'access-control-allow-origin': '*' }, body: '' } },
    }
    const { list, maker, friend } = await t.family({ maker: { shops, copying: true }, friend: { shops: { 'cdn.shopify.com': picture } } })
    await fill(maker, { name: 'Socks' }); await paste(t, maker, 'url', 'https://darntough.com/products/hiker-sock'); await toAdd(maker).click(); first.open()
    await status(maker).getByText('Added.').waitFor(); await news(friend)
    await t.check('saved before the shop answered, a gift still gets its picture', async () => (await photo(row(friend, 'Socks'))).join() === 'true')
    await t.check('and its price', async () => /\$24\.95/.test(await text(row(friend, 'Socks'))))
    await paste(t, maker, 'url', 'https://darntough.com/products/hiker-sock'); await t.check('pasting a link fills in the price', async () => await value(maker, 'price') === '$24.95' && /shop’s price today/.test(await text(maker.locator('#gift-form'))))
    await maker.reload(); await toAdd(maker).waitFor(); await fill(maker, { price: '$5' }); await paste(t, maker, 'url', 'https://darntough.com/products/hiker-sock')
    await t.check('but never replaces one someone typed', async () => await value(maker, 'name') === 'Hiker sock' && await value(maker, 'price') === '$5')
    await maker.reload(); await toAdd(maker).waitFor()

    await paste(t, maker, 'url', 'https://darntough.com/products/late-sock'); await asked
    await paste(t, maker, 'url', 'https://shop.example/products/blue-mug')
    const [answer] = await Promise.all([maker.waitForResponse(/late-sock/), late.open()]); await answer.finished()
    await t.check('a late answer doesn’t name a different gift', async () => await value(maker, 'name') === 'Blue mug')
    await submit(maker); await news(friend); await row(friend, 'Blue mug').waitFor()
    await t.check('or give it the wrong picture', (await photo(row(friend, 'Blue mug'))).length === 0 && !(await list.gift('Blue mug')).picture && !friend.context().asked.some(a => /late/.test(a)))

    await fill(maker, { name: 'More socks' }); await paste(t, maker, 'url', 'https://darntough.com/products/broken'); await maker.getByLabel(fields.name).press('Enter') // a click could miss, because the button moves when the shop answers
    await t.check('when the shop fails, the gift is still saved', () => row(maker, 'More socks').isVisible())
  },

  async 'C2-3'(t) {
    const asks = {}, sells = (title, src, price) => says({ product: { title, image: src && { src: `//cdn.shopify.com/${src}.jpg` }, variants: [{ id: 1, price, price_currency: 'USD' }] } })
    let ready = false // whether the shop has pictures yet
    const shops = { 'cdn.shopify.com': picture, 'darntough.com': r => {
      const what = r.url().match(/products\/([\w-]+)/)[1]; asks[what] = (asks[what] ?? 0) + 1
      return what === 'new-hat' ? sells('New hat', 'hat', '30.00') : sells(what, ready && what, '24.95')
    } }, sock = 'https://darntough.com/products/hiker-sock', glove = 'https://darntough.com/products/glove', hat = 'https://darntough.com/products/new-hat'
    const { maker, friend } = await t.family({ maker: { shops, copying: true }, friend: { shops: { 'cdn.shopify.com': picture } } }), form = maker.locator('#gift-form'), pictures = maker.getByRole('checkbox', { name: 'Show this picture' })
    const choice = what => form.locator('.choice-form').getByLabel(what), shownWith = async name => (await photo(row(friend, name))).join() === 'true'
    const open = async name => { await changeIt(maker, name).click(); await form.getByText('Change this gift').waitFor() }
    await paste(t, maker, 'url', sock); await t.check('at first the shop has no picture', async () => await value(maker, 'price') === '$24.95' && asks['hiker-sock'] === 1)
    await fill(maker, { name: 'My socks', price: '$20' }); await submit(maker); await news(friend); await row(friend, 'My socks').waitFor()
    await t.check('so there’s a drawing', async () => (await photo(row(friend, 'My socks'))).length === 0)

    ready = true; asks['hiker-sock'] = 0
    await open('My socks'); await pictures.waitFor()
    await t.check('opening it to change it finds the picture the shop has now', () => asks['hiker-sock'] === 1)
    await t.check('without touching the name or the price', async () => await value(maker, 'name') === 'My socks' && await value(maker, 'price') === '$20')
    await t.check('but it does say what the shop asks today', async () => /shop’s price today is \$24\.95/.test(await text(form)))
    await saveGift(maker).click(); await status(maker).getByText('Saved.').waitFor(); await news(friend)
    await t.check('friends get the picture once it’s saved', () => shownWith('My socks'))

    asks['hiker-sock'] = 0; await open('My socks'); await pictures.waitFor()
    await maker.waitForTimeout(300); t.same('with a picture, opening it doesn’t bother the shop', asks['hiker-sock'], 0)
    await paste(t, maker, 'url', hat); await t.check('a new link is looked up', async () => asks['new-hat'] >= 1 && /shop’s price today is \$30/.test(await text(form)))
    await t.check('and what was there stays until the person changes it', async () => await value(maker, 'name') === 'My socks' && await value(maker, 'price') === '$20')

    ready = false; await button(maker, 'Add another choice').click(); await choice('Its link (optional)').fill(glove); await choice('Its link (optional)').blur()
    await t.check('a choice’s link is looked up too', async () => await choice('Its price (optional)').inputValue() === '$24.95')
    await choice('What is it?').fill('Gloves'); await saveGift(maker).click(); await status(maker).getByText('Saved.').waitFor()
    ready = true; asks.glove = 0; asks['new-hat'] = 0; await maker.getByRole('button', { name: /^Change My socks/ }).click(); await form.getByText('Change this gift').waitFor()
    await t.check('a choice with only a drawing is looked up when the gift is opened', async () => await form.getByLabel('Show its picture').isVisible() && asks.glove === 1)
    t.same('and the one that has a picture isn’t', asks['new-hat'], 0)
    await choice('Its link (optional)').fill(sock); await choice('Its link (optional)').blur()
    await t.check('changing a choice’s link looks that up', () => asks['hiker-sock'] >= 1)
    await t.check('and nothing is left saying it’s still asking', async () => !/Asking the shop/.test(await text(form)))
  },

  async 'C3-1'(t) {
    const shops = { 'm.media-amazon.com': r => (r.url().includes('GOOD') ? picture : r.url().includes('TINY') ? dot : broken) }
    const { maker, friend } = await t.family({ gifts: [], maker: { shops }, friend: { shops } })
    const amazon = code => `https://www.amazon.com/Thing/dp/${code}`, form = maker.locator('#gift-form'), untick = maker.getByRole('checkbox', { name: 'Show this picture' })
    for (const [name, code] of [['Kettle', 'B0000GOOD1'], ['Hidden', 'B0000GOOD2'], ['Lost', 'B0000GONE1'], ['Dot', 'B0000TINY1']]) {
      await fill(maker, { url: amazon(code), name })
      if (name === 'Hidden') await untick.uncheck()
      await submit(maker)
    }
    await news(friend); await row(friend, 'Dot').waitFor()
    await t.check('a friend sees the first gift’s picture', async () => (await photo(row(friend, 'Kettle'))).join() === 'true')
    const tried = code => friend.context().asked.some(a => a.includes(code))
    for (const [name, why, code, asks] of [['Hidden', 'the maker unticked it', 'GOOD2', false], ['Lost', 'the picture fails', 'GONE1', true], ['Dot', 'the picture is a single dot', 'TINY1', true]]) await t.check(`a drawing when ${why}`, async () => tried(code) === asks && (await photo(row(friend, name))).length === 0 && await row(friend, name).locator('.parcel svg').first().isVisible())
    await fill(maker, { url: 'https://www.bestbuy.com/product/sony-headphones-black/J7XSRH5447' }); await maker.keyboard.press('Tab')
    await t.check('a Best Buy link with no product number explains why there’s no picture', async () => /doesn’t include the product’s number/.test(await text(form)))
  },

  async 'C4-1'(t) {
    const { maker, friend } = await t.family(), before = await order(friend), link = 'https://shop.example/bigger-kite'
    await pick(friend, 'Kite')
    await changeIt(maker, 'Kite').click(); await fill(maker, { price: '$45', url: link }); await saveGift(maker).click(); await status(maker).getByText('Saved.').waitFor()
    await news(friend)
    await t.check('the friend sees the new details', async () => /\$45/.test(await text(row(friend, 'Kite'))) && await row(friend, 'Kite').getByRole('link').getAttribute('href') === link)
    await t.check('and still has it', async () => /You’re getting this/.test(await text(row(friend, 'Kite'))))
    t.same('in the same place, and only once', await order(friend), before)
    t.same('for the maker too', await order(maker), before)
  },

  async 'C4-2'(t) {
    const { list, maker, friend } = await t.family(), other = await t.visit(list.friends)
    await pick(friend, 'Lamp'); await news(other)
    await removeIt(maker, 'Lamp').click(); await inDialog(maker, 'Cancel').click(); await news(maker)
    await t.check('Cancel changes nothing', await row(maker, 'Lamp').isVisible() && !(await list.gift('Lamp')).removed)
    await removeIt(maker, 'Lamp').click(); await inDialog(maker, 'Take it off').click(); await inDialog(maker, 'Take it off anyway').click()
    await t.check('it’s gone for the maker', async () => await row(maker, 'Lamp').count() === 0)
    await Promise.all([news(friend), news(other)])
    await t.check('and for someone who hadn’t picked it', async () => await row(other, 'Lamp').count() === 0)
    await t.check('whoever picked it is told, and to check before buying', async () => { const s = await text(row(friend, 'Lamp')); return /taken off the list/.test(s) && /Check with them before you buy/.test(s) })
    await button(friend, 'OK, I won’t get it: Lamp').click()
    await t.check('“OK, I won’t get it” clears it', async () => await row(friend, 'Lamp').count() === 0)
  },

  async 'C4-3'(t) {
    const { list, maker, friend } = await t.family(), other = await t.visit(list.friends)
    await pick(friend, 'Cups', { many: 2 }); await news(other); await pick(other, 'Cups', { many: 2 })
    await changeIt(maker, 'Cups').click(); await fill(maker, { many: 3 }); await saveGift(maker).click(); await status(maker).getByText('Saved.').waitFor()
    await Promise.all([news(friend), news(other)])
    await t.check('the later friend is told how many were still needed, and asked what to do', async () => { const s = await text(row(other, 'Cups')); return /Only 1 more was needed, and you picked 2/.test(s) && /Are you still getting it\?/.test(s) })
    await t.check('the earlier friend keeps both', async () => /You’re getting 2/.test(await text(row(friend, 'Cups'))) && !/Are you still/.test(await text(row(friend, 'Cups'))))
  },

  async 'C4-4'(t) {
    const { list, maker } = await t.family({ friend: false })
    await changeIt(maker, 'Lamp').click()
    await removeIt(maker, 'Lamp').click(); await inDialog(maker, 'Take it off').click(); await status(maker).getByText('Taken off your list.').waitFor()
    const save = saveGift(maker)
    if (await save.isVisible()) { await save.click(); await answered(maker) }
    await t.check('a gift taken off the list doesn’t quietly return', !(await list.view()).some(i => i.name === 'Lamp'))
  },

  async 'C4-5'(t) {
    const { list, maker: one } = await t.family({ friend: false }), two = await t.visit(list.own); await row(two, 'Lamp').waitFor()
    for (const p of [one, two]) await changeIt(p, 'Lamp').click()
    await fill(one, { price: '$45' }); await saveGift(one).click(); await status(one).getByText('Saved.').waitFor(); await news(two)
    await fill(two, { name: 'Desk lamp' }); await saveGift(two).click(); await status(two).getByText('Saved.').waitFor()
    t.same('both changes are kept', (({ price, exact }) => [price, exact])(await list.gift('Desk lamp')), ['$45', true])
  },

  async 'C4-6'(t) {
    const { list, maker } = await t.family({ friend: false })
    await changeIt(maker, 'Lamp').click(); await list.change('Lamp', { price: '$45' }) // on another device, and this page hasn't heard
    await fill(maker, { name: 'Desk lamp' }); await saveGift(maker).click(); await status(maker).getByText('Saved.').waitFor()
    t.same('the change this page hadn’t heard about is kept', (({ price, exact }) => [price, exact])(await list.gift('Desk lamp')), ['$45', true])
    await changeIt(maker, 'Kite').click(); await list.owner.removeItem(await list.gift('Kite'))
    await fill(maker, { price: '$9' }); await saveGift(maker).click(); await t.check('and a gift taken off meanwhile stays off', async () => await row(maker, 'Kite').count() === 0)
    await t.check('for everyone', async () => !(await list.gift('Kite')) || (await list.gift('Kite')).removed)
  },

  async 'C5-1'(t) {
    const { maker, friend } = await t.family({ when: 'Friday', note: 'Old note' })
    await pick(friend, 'Kite'); const gifts = await order(friend)
    await openDetails(maker)
    await fill(maker, { title: 'Renamed list', when: 'Sunday 9 May', note: 'New note', look: 'Christmas' }); await saveDetails(maker).click()
    await t.check('the maker sees “Saved.”', () => status(maker).getByText('Saved.').isVisible())
    await news(friend)
    await t.check('the friend sees the new name, date, note and look without reopening it', async () => await heading(friend, 'Renamed list').isVisible() && await reads(friend, 'Sunday 9 May') && await reads(friend, 'New note') && !await reads(friend, 'Old note') && await friend.locator('body.l-hanging').count() === 1)
    t.same('and the browser tab has the new name', await friend.title(), 'Renamed list')
    await t.check('gifts and picks are untouched', JSON.stringify(await order(friend)) === JSON.stringify(gifts) && await dropIt(friend, 'Kite').isVisible())
  },

  async 'C5-2'(t) {
    const { list, maker: laptop } = await t.family({ friend: false }), phone = await t.visit(list.own), change = async (p, what) => { await openDetails(p); await fill(p, what); await saveDetails(p).click(); await answered(p) }
    await toAdd(phone).waitFor(); await change(phone, { when: 'Saturday 1 May' }); await news(laptop)
    await change(laptop, { note: 'Any colour' })
    const { details } = await list.owner.load(), told = (await heard(laptop)).some(s => /changed/.test(s))
    await t.check('the form closes once it’s saved', () => laptop.locator('#change').isHidden())
    await t.check('the list has the new date and the new note, or the laptop is told something changed first', told || (details.when === 'Saturday 1 May' && details.note === 'Any colour'))
  },

  async 'C5-3'(t) {
    const { list, maker } = await t.family({ friend: false, when: 'Friday' }), box = name => maker.getByLabel(fields[name]), details = maker.locator('#change')
    await openDetails(maker); await fill(maker, { title: 'Half typed' })
    await list.owner.saveDetails({ ...(await list.owner.load()).details, when: 'Sunday' }); await news(maker)
    await t.check('news from another device shows in the form', async () => await box('when').inputValue() === 'Sunday')
    t.same('and doesn’t touch what’s half typed', await box('title').inputValue(), 'Half typed')
    await details.getByRole('button', { name: 'Cancel' }).click(); await t.check('“Cancel” closes the form', () => details.isHidden())
    await openDetails(maker); t.same('and forgets what was typed', [await box('title').inputValue(), await box('when').inputValue()], ['Family list', 'Sunday'])
    t.same('the list itself hasn’t changed', (await list.owner.load()).details.title, 'Family list')
  },

  async 'C6-1'(t) {
    const { list, maker, friend } = await t.family()
    const everything = async () => ({ kite: await row(maker, 'Kite').evaluate(e => e.outerHTML), cups: await row(maker, 'Cups').evaluate(e => e.outerHTML) }), page = () => maker.evaluate(() => document.documentElement.outerHTML)
    const before = await everything()
    await pick(friend, 'Kite', { who: 'Lena' }); await pick(friend, 'Cups', { who: 'Lena' })
    await list.owner.saveItem({ name: 'Marker', url: '', price: '', quantity: 1, exact: false }); await news(maker); await row(maker, 'Marker').waitFor() // so we know the page has the latest
    t.same('kept a surprise, the page is the same as before anything was picked', await everything(), before)
    await t.check('and Lena’s name is nowhere in it', !/Lena/.test(await page()))
    await choose(maker, { see: true, sure: 'Cancel' }); t.same('it asks first, and Cancel shows nothing', await everything(), before)
    await choose(maker, { see: true, sure: 'Show me' })
    await t.check('chosen, both picks show', async () => /Lena is getting this/.test(await text(row(maker, 'Kite'))) && /Lena is getting this.*3 of 4 still needed/.test(await text(row(maker, 'Cups'))))
    await maker.reload(); await t.check('and still do after a reload', async () => /Lena is getting this/.test(await text(row(maker, 'Kite'))))
    await choose(maker, { see: false }); t.same('a surprise again, nothing shows', await everything(), before)
    await maker.reload(); await row(maker, 'Marker').waitFor()
    await t.check('nor after a reload', async () => JSON.stringify(await everything()) === JSON.stringify(before) && !/Lena/.test(await page()))
  },

  async 'C6-2'(t) {
    const { maker, friend } = await t.family(), lena = () => maker.evaluate(() => /Lena/.test(document.documentElement.outerHTML)), now = text(maker.locator('#knowing-now')), day = n => { const d = new Date(Date.now() + n * 86_400_000); return new Date(d - d.getTimezoneOffset() * 60_000).toISOString().slice(0, 10) }
    await pick(friend, 'Kite', { who: 'Lena' }); await now
    await choose(maker, { day: day(3) }); await news(maker)
    await t.check('before the event, it’s a surprise, and the page says until when', async () => !await lena() && /a surprise until /.test(await text(maker.locator('#knowing-now'))))
    await openDetails(maker); await fill(maker, { when: 'A week later' }); await saveDetails(maker).click()
    await t.check('changing the date people read is a reminder to change the day too', async () => (await heard(maker)).some(s => /change its day under “Surprises”/.test(s)))
    await maker.clock.setFixedTime(Date.now() + 3 * 86_400_000); await news(maker); await t.check('nothing shows on the day itself', async () => !await lena())
    await maker.clock.setFixedTime(Date.now() + 4 * 86_400_000); await news(maker); await t.check('the day after, it shows who got what', async () => /Lena is getting this/.test(await text(row(maker, 'Kite'))) && /The event is over/.test(await text(maker.locator('#knowing-now'))))
  },

  async 'C4-7'(t) {
    const { list, maker, friend } = await t.family(), own = gift => button(maker, `I’m buying this myself: ${gift}`), ask = async gift => { await removeIt(maker, gift).click(); const said = (await text(dialog(maker))).replaceAll(gift, ''); await inDialog(maker, 'Cancel').click(); return said }
    await pick(friend, 'Kite', { who: 'Lena' }); await news(maker)
    t.same('the first question is the same whether or not someone picked it', await ask('Kite'), await ask('Lamp'))
    await removeIt(maker, 'Kite').click(); await inDialog(maker, 'Take it off').click()
    await t.check('then it warns that someone may have it covered, without saying who', async () => { const s = await text(dialog(maker)); return /Someone may have this covered/.test(s) && !/Lena/.test(s) })
    await inDialog(maker, 'Keep it on my list').click(); await news(maker); await t.check('it can still stay', async () => await row(maker, 'Kite').isVisible() && !(await list.gift('Kite')).removed)
    await own('Kite').click(); await inDialog(maker, 'Take it off').click(); await t.check('the same goes for buying it themselves', async () => /Someone may have this covered.*may not need to buy it/.test(await text(dialog(maker))))
    await inDialog(maker, 'Take it off anyway').click(); await status(maker).getByText('Taken off your list.').waitFor(); await news(friend); await t.check('and the friend is told', async () => /taken off the list/.test(await text(row(friend, 'Kite'))))
    await own('Lamp').click(); await inDialog(maker, 'Take it off').click(); await t.check('a gift nobody picked comes off straight away', async () => await row(maker, 'Lamp').count() === 0 && !await dialog(maker).isVisible())
    await getIt(friend, 'Teapot').click(); await inDialog(friend, 'Hold it for 3 days').click(); await button(friend, 'Stop holding this: Teapot').waitFor() // the maker's page hasn't heard yet
    await removeIt(maker, 'Teapot').click(); await inDialog(maker, 'Take it off').click(); await t.check('a gift put on hold just now gets the warning too', async () => /Someone may have this covered/.test(await text(dialog(maker))))
  },

  async 'C12-1'(t) {
    const { list, maker } = await t.family({ friend: false, maker: { worker: true, setup: notices } }), now = () => text(maker.locator('#knowing-now')), later = (days, hour) => { const d = new Date(); d.setDate(d.getDate() + days); d.setHours(hour, 0, 0, 0); return maker.clock.setFixedTime(d) }
    const shown = () => maker.evaluate(() => JSON.parse(sessionStorage.shown ?? '[]'))
    await t.check('no note unless they ask', !/covered/.test(await now()))
    await list.pick('Kite', 'Lena'); await choose(maker, { often: 'Every day', tell: true }); await news(maker)
    t.same('the browser asks them about notifications, once', await maker.evaluate(() => localStorage.asked), '1')
    await t.check('nothing is said about today', async () => /nothing to tell you yet/.test(await now()))
    await later(1, 8); await news(maker); await t.check('nor before 9 the next morning', async () => /nothing to tell you yet/.test(await now()))
    await later(1, 10); await news(maker); await t.check('then it says some are covered, and not which', async () => /Some of your list is covered/.test(await now()) && !await maker.evaluate(() => /Lena/.test(document.documentElement.outerHTML)))
    await list.pick('Lamp'); await list.pick('Cups', '', 4); await news(maker); await t.check('which doesn’t change during the day', async () => /Some of your list is covered/.test(await now()))
    t.same('a note that’s on the page sends no notification', await shown(), [])
    await later(2, 10); await news(maker); await t.check('from three, it says how many', async () => /3 gifts on your list are covered/.test(await now()))
    await list.pick('Teapot'); await later(3, 10)
    await home(maker); await maker.reload() // somewhere else on the site, when the next note is due
    await t.check('elsewhere, it comes as a notification, and never says that everything is covered', async () => JSON.stringify(await shown()) === JSON.stringify(['Family list: 3 gifts on your list are covered.']))
  },

  async 'C7-1'(t) {
    const { list, maker, friend } = await t.family(), tab = await t.tab(maker.context()), closed = p => () => heading(p, 'This list has been closed').isVisible()
    await tab.goto(`${site}/${list.friends}`); await row(tab, 'Kite').waitFor(); await pick(friend, 'Kite')
    const ask = async answer => { await button(maker, 'Close this list').click(); await inDialog(maker, answer).click() }
    await ask('Cancel'); await Promise.all([news(maker), news(friend)])
    await t.check('Cancel changes nothing', await row(maker, 'Kite').isVisible() && await row(friend, 'Kite').isVisible() && (await list.view()).length === family.length)
    await ask('Close it'); await toMake(maker).waitFor(); await t.check('it says the list is closed', async () => (await heard(maker)).some(s => /Your list is closed/.test(s)))
    await t.check('it’s gone from “Your lists on this device”', !await reads(maker, 'Family list'))
    await Promise.all([news(friend), news(tab)])
    await t.check('the friend’s page says it has been closed', closed(friend))
    await t.check('and so does the maker’s other tab', closed(tab))
    for (const [name, link] of [['friends link', list.friends], ['maker’s own link', list.own]]) { const p = await t.visit(link); await t.check(`the ${name} says so too`, closed(p)) }
    await friend.reload(); await t.check('it doesn’t come back from the friend’s device', closed(friend))
    await home(friend); await t.check('and it’s off the friend’s own page', !await reads(friend, 'Family list'))
    await maker.reload(); await toMake(maker).waitFor(); await t.check('nor from the maker’s', !await reads(maker, 'Family list'))
  },

  async 'C8-1'(t) {
    const { list, maker, friend } = await t.family({ gifts: [{ name: 'Kite' }] }), other = await t.visit(list.friends), form = maker.locator('#gift-form'), either = 'Small tent, Big tent, or Hammock'
    await fill(maker, { name: 'Small tent', price: '$80' })
    for (const [n, name] of [[2, 'Big tent'], [3, 'Hammock']]) { await button(maker, 'Add another choice').click(); await form.getByRole('group', { name: `Choice ${n}` }).getByLabel('What is it?').fill(name) }
    await t.check('“How many” goes away, because it’s only ever one', async () => !await maker.getByLabel(fields.many).isVisible())
    await submit(maker); await news(friend); await row(friend, either).waitFor(); await news(other)
    await t.check('a friend sees every choice, and that it’s just one of them', async () => /Just one of these.*Small tent.*\$80.*Big tent.*Hammock/.test(await text(row(friend, either))))
    await getIt(friend, either).click(); await inDialog(friend, 'I’ll get it').click()
    await t.check('an ordinary gift shows nothing about choices', async () => !/Just one|\b0\b/.test(await text(row(friend, 'Kite'))))
    await t.check('nothing is picked until they say which', () => dialog(friend).isVisible())
    await dialog(friend).getByRole('radio', { name: 'Big tent' }).check(); await inDialog(friend, 'I’ll get it').click()
    await t.check('they’re told which one they’re getting', async () => /You’re getting Big tent/.test(await text(row(friend, either))))
    await news(other)
    await t.check('the whole gift is taken for everyone else', async () => /is getting Big tent/.test(await text(row(other, either))) && await getIt(other, either).count() === 0)
    await t.check('the maker isn’t told', async () => !/is getting/.test(await text(row(maker, either))))

    await changeIt(maker, either).click(); await button(maker, 'Remove choice 3').click(); await saveGift(maker).click(); await status(maker).getByText('Saved.').waitFor(); await news(friend)
    await t.check('losing a choice they didn’t pick doesn’t bother them', async () => /You’re getting Big tent/.test(await text(row(friend, 'Small tent or Big tent'))) && !/was changed/.test(await text(row(friend, 'Small tent or Big tent'))))
    await changeIt(maker, 'Small tent or Big tent').click(); await button(maker, 'Remove choice 2').click(); await saveGift(maker).click(); await status(maker).getByText('Saved.').waitFor(); await news(friend)
    await t.check('losing the one they picked is pointed out', async () => /The one you picked isn’t one of the choices any more/.test(await text(row(friend, 'Small tent'))))
    await dropIt(friend, 'Small tent').click(); await status(friend).getByText('Done.').waitFor(); await news(other)
    await t.check('and changing their mind frees the gift', () => getIt(other, 'Small tent').isVisible())
  },

  async 'C9-1'(t) {
    const { maker, friend } = await t.family({ gifts: [{ name: 'Kite' }, { name: 'Cups' }, { name: 'Lamp' }] }), want = (p, label) => p.locator('#gift-form').getByRole('radio', { name: label })
    t.same('the newest is first to begin with', await order(friend), ['Kite', 'Cups', 'Lamp'])
    await pick(friend, 'Lamp')
    await changeIt(maker, 'Lamp').click(); await want(maker, 'I’d really love this').check(); await saveGift(maker).click(); await status(maker).getByText('Saved.').waitFor()
    await changeIt(maker, 'Kite').click(); await want(maker, 'Nice to have').check(); await saveGift(maker).click(); await row(maker, 'Kite').getByText('Nice to have').waitFor(); await news(friend); await row(friend, 'Kite').getByText('Nice to have').waitFor()
    t.same('what they’d love most goes to the top, and the least to the bottom', await order(friend), ['Lamp', 'Cups', 'Kite'])
    t.same('for the maker too', await order(maker), ['Lamp', 'Cups', 'Kite'])
    await t.check('and it says so in words', async () => /Really wanted/.test(await text(row(friend, 'Lamp'))) && /Nice to have/.test(await text(row(friend, 'Kite'))) && !/Really|Nice/.test(await text(row(friend, 'Cups'))))
    await t.check('whoever had picked it still has it, and isn’t bothered', async () => /You’re getting this/.test(await text(row(friend, 'Lamp'))) && !/was changed/.test(await text(row(friend, 'Lamp'))))
    await add(maker, { name: 'Globe' }); await t.check('the next gift starts out ordinary', async () => await want(maker, 'I’d like this').isChecked() && (await order(maker)).join() === 'Lamp,Globe,Cups,Kite')
  },

  async 'C10-1'(t) {
    const { maker, friend } = await t.family({ gifts: [{ name: 'Kite' }] }), before = friend.url(), path = p => new URL(p.url()).pathname
    await openDetails(maker); await maker.locator('#change').getByRole('radio', { name: 'Christmas', exact: true }).check(); await maker.locator('#change').getByRole('radio', { name: 'Snowy evening' }).check()
    await maker.locator('#change').getByRole('button', { name: 'Save changes' }).click(); await status(maker).getByText('Saved.').waitFor(); await news(friend); await friend.waitForURL('**/christmas-snow#*', { timeout: 5000 }).catch(() => {})
    t.same('a list’s address follows its look, for everyone', [path(maker), path(friend)], ['/christmas-snow', '/christmas-snow'])
    const html = await friend.evaluate(async () => (await fetch(location.pathname)).text())
    await t.check('that address tells chat apps about the look, and nothing about the list', () => /og:title" content="Christmas gift list"/.test(html) && html.includes('/previews/christmas-snow.png') && !/Kite|Family list/.test(html))
    await friend.reload(); await t.check('the list opens there', () => row(friend, 'Kite').isVisible())
    await friend.goto(before); await friend.reload(); await row(friend, 'Kite').waitFor(); await t.check('and the link sent before still works', () => row(friend, 'Kite').isVisible())
  },
}
