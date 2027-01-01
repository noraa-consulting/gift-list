// Ease of use: U-1 to U-9. (How screens look, and their labels, are covered by test/accessibility.mjs.)
import { add, between, button, changeIt, dialog, dropIt, family, fields, fill, focus, getIt, heading, home, inDialog, makeByHand, makeList, news, order, pick, removeIt, row, saveDetails, saveGift, savesFrom, site, status, tabTo, text, toAdd, toMake } from './helpers.mjs'

const phone = (width, height) => ({ viewport: { width, height }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 })
// Anything that makes the page scroll sideways, and any words that are cut off at its edges. The drawings may run off the edge.
const tooWide = p => p.evaluate(() => {
  const w = document.documentElement.clientWidth, out = document.scrollingElement.scrollWidth > w ? ['the page scrolls sideways'] : [], range = document.createRange()
  const walk = document.createTreeWalker(document.getElementById('app'), NodeFilter.SHOW_TEXT)
  while (walk.nextNode()) { const n = walk.currentNode, e = n.parentElement; if (!n.data.trim() || !e.checkVisibility()) continue; range.selectNodeContents(n); for (const r of range.getClientRects()) if (r.right > w + 1 || r.left < -1) { out.push(n.data.trim().slice(0, 30)); break } }
  for (const e of document.querySelectorAll('button, input, textarea, a, summary')) { const r = e.getBoundingClientRect(); if (e.checkVisibility() && r.width && (r.right > w + 1 || r.left < -1)) out.push(`<${e.localName}> ${(e.ariaLabel ?? e.textContent ?? '').slice(0, 30)}`) }
  return out
})
// Words that run into other words, among the pieces of the page that people read.
const overlaps = p => p.evaluate(() => {
  const all = [...document.querySelectorAll('#app :is(h1, h2, h3, p, button, summary, label, a.btn)')].filter(e => e.checkVisibility() && !e.closest('dialog, .looks, .status, .chosen') && e.textContent.trim()).map(e => ({ e, r: e.getBoundingClientRect() })).filter(x => x.r.width && x.r.height), out = []
  for (const [i, a] of all.entries()) for (const b of all.slice(i + 1)) if (!a.e.contains(b.e) && !b.e.contains(a.e) && Math.min(a.r.right, b.r.right) - Math.max(a.r.left, b.r.left) > 2 && Math.min(a.r.bottom, b.r.bottom) - Math.max(a.r.top, b.r.top) > 2) out.push(`${a.e.textContent.trim().slice(0, 25)} / ${b.e.textContent.trim().slice(0, 25)}`)
  return out
})
// Tries to tap everything that can be tapped, without doing it. Gives back what couldn't be: covered, or out of reach.
async function untappable(place) {
  const out = []
  for (const b of await place.locator('button:not([disabled]), a[href], input:not([type=file]), textarea, summary').all()) if (await b.isVisible()) await b.tap({ trial: true, timeout: 3000 }).catch(async () => out.push(await b.evaluate(e => (e.ariaLabel ?? e.textContent.trim()) || e.name)))
  return out
}

export default {
  async 'U-1'(t) {
    const { friend: p } = await t.family({ maker: false }), stops = []
    stops.push(...await tabTo(p, 'I’m getting this: Cups')); await p.keyboard.press('Enter'); await dialog(p).waitFor()
    const inside = []; for (let i = 0; i < 12; i++) { await p.keyboard.press('Tab'); inside.push(await focus(p)) }
    await t.check('the dialog keeps the keyboard inside it', inside.every(f => f.inDialog || f.tag === 'BODY') && inside.filter(f => f.inDialog).length >= 9) // BODY is the browser's own bar
    await p.keyboard.press('Escape'); await dialog(p).waitFor({ state: 'hidden' })
    t.same('Escape closes it, and the keyboard is back where it was', (await focus(p)).name, 'I’m getting this: Cups')
    await p.keyboard.press('Space'); await dialog(p).waitFor(); stops.push(await focus(p), ...await tabTo(p, 'One more')); await p.keyboard.press('Space')
    await t.check('2 can be chosen', async () => await dialog(p).getByLabel('How many', { exact: true }).innerText() === '2')
    stops.push(...await tabTo(p, 'Your name (optional)')); await p.keyboard.press('ControlOrMeta+A'); await p.keyboard.type('Lena'); stops.push(...await tabTo(p, 'I’ll get it')); await p.keyboard.press('Enter')
    await t.check('and picked', async () => /You’re getting 2/.test(await text(row(p, 'Cups'))))
    await status(p).getByText('Saved.').waitFor()
    if (!(await focus(p)).name.startsWith('I’m not getting this: Cups')) stops.push(...await tabTo(p, 'I’m not getting this: Cups'))
    await p.keyboard.press('Space'); await t.check('and undone', () => getIt(p, 'Cups').isVisible())
    t.same('you can always see where you are', stops.filter(f => f.tag !== 'BODY' && !(f.ring && f.onScreen)).map(f => f.name || f.tag), [])
  },

  async 'U-2'(t) {
    const p = await t.visit(site), type = async (label, words) => { await tabTo(p, label, { most: 1 }); await p.keyboard.type(words) } // `most: 1`: the very next stop, so this checks the order too
    await tabTo(p, fields.title, { most: 3 }); await p.keyboard.type('By keyboard'); await type(fields.when, 'Sunday')
    await tabTo(p, 'Any occasion', { most: 1 }); await p.keyboard.press('ArrowRight')
    await t.check('a look can be chosen with the arrow keys', () => p.getByRole('radio', { name: 'Birthday' }).isChecked())
    await tabTo(p, 'Candles on a cake', { most: 1 }); await type('Age', '7'); await type(fields.note, 'Hello'); await tabTo(p, 'Make my list', { most: 1 }); await p.keyboard.press('Enter')
    await heading(p, 'By keyboard').waitFor(); await toAdd(p).waitFor()
    await t.check('a list can be made, going through the form in order', p.locator('body.l-table').isVisible())
    await tabTo(p, 'Link (optional)'); await type(fields.name, 'Kite'); await tabTo(p, 'Something similar', { most: 1 }); await p.keyboard.press('ArrowDown'); await tabTo(p, 'I’d like this', { most: 1 }); await type(fields.price, '$20'); await type(fields.many, ''); await tabTo(p, 'Add another choice', { most: 1 }); await tabTo(p, 'Add to list', { most: 1 }); await p.keyboard.press('Enter')
    await t.check('a gift can be added, going through the form in order', async () => /^Kite \$20 Wants 1 This exact one/.test(await text(row(p, 'Kite'))))
    await status(p).getByText('Added.').waitFor(); await tabTo(p, 'Change Kite'); await p.keyboard.press('Enter')
    await t.check('“Change” leads straight to the gift’s name', async () => { const f = await focus(p); return f.form === 'gift-form' && f.name.startsWith(fields.name) })
    await p.keyboard.press('End'); await p.keyboard.type(' (red)'); await p.keyboard.press('Enter')
    await t.check('and the gift can be changed', () => row(p, 'Kite (red)').isVisible())
    await status(p).getByText('Saved.').waitFor(); await tabTo(p, 'Choose what we tell you'); await p.keyboard.press('Enter'); await tabTo(p, 'Keep it a surprise', { most: 1 }); await p.keyboard.press('ArrowDown')
    await t.check('moving through the choices shows nothing yet', async () => !/No one is getting this yet/.test(await text(row(p, 'Kite (red)'))))
    await tabTo(p, 'Day of the event', { most: 1 }); await tabTo(p, 'Save'); await p.keyboard.press('Enter'); await dialog(p).waitFor(); await tabTo(p, 'Show me', { most: 2 }); await p.keyboard.press('Enter')
    await t.check('who’s getting what can be shown', async () => /No one is getting this yet/.test(await text(row(p, 'Kite (red)'))))
    await tabTo(p, 'Close this list'); await p.keyboard.press('Enter'); await dialog(p).waitFor()
    const sent = savesFrom(p)
    await p.keyboard.press('Enter'); await dialog(p).waitFor({ state: 'hidden' }); await news(p); await p.reload()
    await t.check('in the “Close this list” question, pressing Enter straight away cancels', async () => await row(p, 'Kite (red)').isVisible() && sent.length === 0)
  },

  async 'U-3'(t) {
    const { list, maker, friend } = await t.family(), on = async (name, p, right) => t.check(`the keyboard is somewhere sensible after ${name}`, async () => { const f = await focus(p); if (!right(f)) throw new Error(`It was on ${f.tag} “${f.name}”`); return true }, { within: 3000 })
    const press = async (p, b) => { await b.focus(); await p.keyboard.press('Enter') }, near = gift => f => f.gift === gift && f.tag === 'BUTTON', inForm = f => f.form === 'gift-form', top = f => f.tag === 'H1'
    await press(friend, getIt(friend, 'Lamp')); await dialog(friend).waitFor(); await press(friend, inDialog(friend, 'I’ll get it')); await status(friend).getByText('Saved.').waitFor()
    await on('picking a gift', friend, near('Lamp'))
    const held = JSON.stringify(await focus(friend)); await list.pick('Teapot'); await news(friend); await row(friend, 'Teapot').getByText('Someone is getting this').waitFor()
    t.same('a check for news doesn’t move it', JSON.stringify(await focus(friend)), held)
    await press(friend, dropIt(friend, 'Lamp')); await status(friend).getByText('Done.').waitFor(); await on('changing your mind', friend, near('Lamp'))
    await getIt(friend, 'Kite').click(); await list.pick('Kite'); await press(friend, inDialog(friend, 'I’ll get it')); await press(friend, button(friend, 'Yes, I still am getting Kite')); await button(friend, 'Yes, I still am getting Kite').waitFor({ state: 'hidden' })
    await on('“Yes, I still am”', friend, near('Kite'))
    await fill(maker, { name: 'Globe' }); await press(maker, toAdd(maker)); await status(maker).getByText('Added.').waitFor(); await on('adding a gift', maker, inForm)
    await press(maker, changeIt(maker, 'Globe')); await fill(maker, { price: '$9' }); await press(maker, saveGift(maker)); await status(maker).getByText('Saved.').waitFor(); await on('saving a changed gift', maker, f => inForm(f) || near('Globe')(f))
    await press(maker, removeIt(maker, 'Globe')); await press(maker, inDialog(maker, 'Take it off')); await status(maker).getByText('Taken off').waitFor(); await on('taking a gift off', maker, f => top(f) || !!f.gift || inForm(f))
    await maker.getByRole('link', { name: 'Make another list' }).press('Enter'); await toMake(maker).waitFor(); await fill(maker, { title: 'Another' }); await press(maker, toMake(maker)); await toAdd(maker).waitFor(); await on('making a list', maker, top)
    await home(maker); await maker.getByRole('link', { name: 'Family list' }).press('Enter'); await row(maker, 'Kite').waitFor(); await on('opening a list', maker, top)
  },

  async 'U-4'(t) {
    const { maker, friend } = await t.family(), found = f => f.tag !== 'BODY' && f.usable && f.onScreen, on = (name, p, right = found) => t.check(name, async () => { const f = await focus(p); if (!right(f)) throw new Error(`It was on ${f.tag} “${f.name}”`); return true }, { within: 1500 })
    await changeIt(maker, 'Lamp').press('Enter'); await button(maker, 'Cancel').press('Enter'); await toAdd(maker).waitFor()
    await on('the keyboard isn’t lost after “Change” then “Cancel”', maker)
    await button(maker, 'Change the name, date or look').press('Enter'); await on('“Change the name, date or look” leads straight to the name', maker, f => f.form === 'details-form' && f.name.startsWith(fields.title)); await fill(maker, { when: 'Sunday' }); await saveDetails(maker).press('Enter'); await status(maker).getByText('Saved.').waitFor()
    await on('or after saving the name, date or look', maker, f => found(f) && f.name.startsWith('Change the name'))
    await button(maker, 'Change the name, date or look').press('Enter'); await maker.locator('#change').getByRole('button', { name: 'Cancel' }).press('Enter'); await on('or after cancelling that', maker, f => found(f) && f.name.startsWith('Change the name'))
    await getIt(friend, 'Cups').press('Enter'); for (let i = 0; i < 3; i++) await inDialog(friend, 'One more').press('Enter')
    await t.check('“One more” stops at the most allowed', inDialog(friend, 'One more').isDisabled())
    await on('and the keyboard is still inside the dialog', friend, f => f.inDialog && f.usable)
  },

  async 'U-5'(t) {
    const long = 'Extraordinarily'.repeat(14).slice(0, 200)
    await Promise.all([[320, 568], [375, 667]].map(async size => {
      const { list, maker, friend } = await t.family({ gifts: [...family, { name: long }], maker: phone(...size), friend: phone(...size) }), at = `${size[0]} wide:`
      t.same(`${at} nothing scrolls sideways or is cut off for a friend`, await tooWide(friend), [])
      t.same(`${at} or for the maker`, await tooWide(maker), [])
      t.same(`${at} a friend can tap every button`, await untappable(friend.locator('#app')), [])
      t.same(`${at} and so can the maker`, await untappable(maker.locator('#app')), [])
      for (const gift of ['Cups', long]) {
        await getIt(friend, gift).tap(); await dialog(friend).waitFor()
        t.same(`${at} the dialog for ${gift === long ? 'a very long name' : gift} fits`, await tooWide(friend), [])
        await friend.setViewportSize({ width: size[1], height: 320 }); t.same(`${at} and its buttons can be tapped on its side, for ${gift === long ? 'a very long name' : gift}`, await untappable(dialog(friend)), []); await friend.setViewportSize({ width: size[0], height: size[1] })
        await inDialog(friend, 'Cancel').tap(); await dialog(friend).waitFor({ state: 'hidden' })
      }
      // Where the page is after a tap is where the next button has to be free.
      const covered = (p, b) => b.evaluate(e => { const r = e.getBoundingClientRect(), m = document.querySelector('.status').getBoundingClientRect(); return m.height > 0 && r.bottom > 0 && r.top < innerHeight && r.bottom - 4 > m.top && r.top + 4 < m.bottom && r.right > m.left && r.left < m.right })
      await getIt(friend, 'Cups').tap(); await inDialog(friend, 'I’ll get it').tap()
      await status(friend).getByText('Saved.').waitFor(); t.same(`${at} the message after picking doesn’t cover the button to undo it`, await covered(friend, dropIt(friend, 'Cups')), false)
      await dropIt(friend, 'Cups').tap(); await getIt(friend, 'Cups').waitFor(); await status(friend).getByText('Done.').waitFor()
      t.same(`${at} a pick can be undone by touch, and the message doesn’t cover the button`, await covered(friend, getIt(friend, 'Cups')), false)
      await fill(maker, { name: 'Added by phone' }); await toAdd(maker).tap(); await status(maker).getByText('Added.').waitFor()
      t.same(`${at} after adding a gift, the message doesn’t cover the next box`, await covered(maker, maker.getByLabel(fields.url)), false)
      t.same(`${at} and nothing is cut off with it on the list`, await tooWide(maker), [])
      await t.check(`${at} the gift was added`, !!await list.gift('Added by phone'))
    }))
  },

  async 'U-6'(t) {
    const { maker, friend } = await t.family({ maker: phone(375, 667), friend: phone(375, 667) })
    for (const [who, p] of [['friend’s', friend], ['maker’s', maker]]) {
      const tools = await p.context().newCDPSession(p), sizes = () => p.evaluate(() => Object.fromEntries(Object.entries({ heading: 'h1', gift: '#gifts h3', words: '.about h2 + p', button: '.btn', page: 'html' }).map(([k, s]) => [k, parseFloat(getComputedStyle(document.querySelector(s)).fontSize)])))
      await tools.send('Emulation.setPageScaleFactor', { pageScaleFactor: 2 })
      await t.check(`the ${who} page can be zoomed to 200% with two fingers`, async () => Math.abs(await p.evaluate(() => visualViewport.scale) - 2) < 0.05)
      await tools.send('Emulation.setPageScaleFactor', { pageScaleFactor: 1 })
      const before = await sizes(); await tools.send('Page.setFontSizes', { fontSizes: { standard: 32, fixed: 26 } })
      await t.check(`the browser’s text size is now twice as big for the ${who} page`, async () => (await sizes()).page === 32)
      const after = await sizes(), stuck = ['heading', 'gift', 'words', 'button'].filter(k => after[k] < before[k] * 1.5)
      t.same(`the ${who} text really gets bigger`, { 'didn’t grow': stuck }, { 'didn’t grow': [] })
      t.same(`with bigger text, nothing on the ${who} page is cut off, overlaps or can’t be tapped`, [await tooWide(p), await overlaps(p), await untappable(p.locator('#app'))], [[], [], []])
    }
    // A computer's zoom gives the page half the room. 640 wide, zoomed to 200%, leaves 320.
    const list = await makeList({ title: 'Family list', gifts: family })
    for (const link of [list.friends, list.own]) { const p = await t.visit(link, { viewport: { width: 320, height: 400 }, deviceScaleFactor: 2 }); await row(p, 'Kite').waitFor(); t.same(`a small window zoomed to 200% shows all of the ${link === list.own ? 'maker’s' : 'friend’s'} page`, [await tooWide(p), await overlaps(p)], [[], []]) }
  },

  async 'U-7'(t) {
    const moving = p => p.evaluate(() => [...document.getAnimations().filter(a => a.playState === 'running').map(a => a.animationName ?? a.transitionProperty), ...[...document.querySelectorAll('marquee, video, animate, animateTransform, animateMotion')].map(e => e.localName)])
    const looks = await Promise.all([['birthday', 6], ['christmas', null]].map(async ([look, years]) => ({ look, list: await makeList({ title: look, look, years, gifts: family }) })))
    await Promise.all(looks.map(async ({ look, list }) => {
      const [still, usual] = await Promise.all(['reduce', 'no-preference'].map(reducedMotion => t.visit(list.friends, { reducedMotion }))); await Promise.all([still, usual].map(p => row(p, 'Kite').waitFor()))
      t.same(`${look}: with less motion, nothing moves`, await moving(still), [])
      if (look === 'birthday') await t.check('birthday: without it, the candles flicker, so this check can see movement', async () => (await moving(usual)).length > 0, { within: 1000 })
      t.same(`${look}: every movement is set to stop within 5 seconds`, await usual.evaluate(() => document.getAnimations().map(a => a.effect.getComputedTiming().endTime).filter(ms => !(ms <= 5000))), [])
      await t.check(`${look}: and it does`, async () => (await moving(usual)).length === 0, { within: 5500 })
      t.same(`${look}: with less motion, still nothing moves later`, await moving(still), [])
    }))
  },

  async 'U-8'(t) {
    const title = 'عيد ميلاد سعيد 🎂', names = ['👨‍👩‍👧‍👦 portrait', 'שעון Casio F-91W 38', 'Crème brûlée à l’été'], who = 'דנה', maker = await t.visit(site)
    await makeByHand(maker, { title }); for (const name of names) await add(maker, { name })
    const link = maker.url(), friend = await t.visit(link); await row(friend, names[2]).waitFor(); await pick(friend, names[1], { who }); await friend.reload(); await row(friend, names[1]).waitFor()
    const other = await t.visit(link); await row(other, names[1]).waitFor()
    for (const [name, p] of [['the maker', maker], ['a friend', friend], ['another friend', other]]) t.same(`every name is exactly as typed for ${name}`, [await p.getByRole('heading', { level: 1 }).textContent(), await order(p), await p.title()], [title, [...names].reverse(), title])
    await t.check('the friend’s own name too', async () => (await text(row(other, names[1]))).includes(`${who} is getting this.`))
    const cups = await makeList({ gifts: [{ name: 'Cups', quantity: 4 }] }), both = await t.visit(cups.friends); await cups.pick('Cups', who); await pick(both, 'Cups', { many: 2 })
    await t.check('and next to their own pick', async () => (await text(row(both, 'Cups').locator('.state'))) === `You’re getting 2. So is ${who}. 1 of 4 still needed.`)
    // Where pieces of a sentence are on the screen, from left to right
    const at = (place, ...pieces) => place.evaluate((e, pieces) => { const all = e.textContent, walk = document.createTreeWalker(e, NodeFilter.SHOW_TEXT), nodes = []; while (walk.nextNode()) nodes.push(walk.currentNode); return pieces.map(w => { let i = all.indexOf(w), n = 0; while (i >= nodes[n].length) i -= nodes[n++].length; const r = document.createRange(); r.setStart(nodes[n], i); r.setEnd(nodes[n], Math.min(nodes[n].length, i + w.length)); const b = r.getBoundingClientRect(); return Math.round(b.left) }) }, pieces)
    const rising = xs => xs.every((x, i) => !i || x > xs[i - 1])
    await t.check('English around a Hebrew name still reads properly', rising(await at(row(other, names[1]).locator('.state'), who, 'is getting', 'this')))
    const [first, brand] = await at(row(other, names[1]).locator('h3'), 'שעון', 'Casio')
    await t.check('a Hebrew name with an English brand in it starts on the right, as Hebrew does', first > brand)
    await home(friend); t.same('the start page shows the list’s name exactly as typed', await friend.locator('.mine-lists a').evaluate(e => e.firstChild.data), title)
  },

  async 'U-9'(t) {
    const list = await makeList({ title: 'A very big list', gifts: Array.from({ length: 200 }, (_, i) => ({ name: `Gift ${i + 1}` })) }), start = Date.now(), friend = await t.visit(list.friends)
    await row(friend, 'Gift 200').waitFor(); const seconds = (Date.now() - start) / 1000
    await t.check('a list with 200 gifts opens within 5 seconds', seconds < 5 || (() => { throw new Error(`It took ${seconds} seconds`) }))
    t.same('and all of them are there', (await order(friend)).length, 200)
    await getIt(friend, 'Gift 200').click(); const place = () => row(friend, 'Gift 200').evaluate(e => e.getBoundingClientRect().top), before = await place()
    await inDialog(friend, 'I’ll get it').click(); await status(friend).getByText('Saved.').waitFor()
    await t.check('picking the last one doesn’t jump the page', Math.abs(await place() - before) < 5 && before > 0)

    const { maker } = await t.family({ friend: false })
    await between(maker, { POST: r => r.fulfill({ status: 409, json: { status: 409, saved: 0, receipts: [], error: 'list is full' } }) })
    await fill(maker, { name: 'One too many', price: '$1' }); await toAdd(maker).click()
    await t.check('a full list says so', () => status(maker).getByText('This list is full').isVisible())
    t.same('and what was typed stays in the form', [await maker.getByLabel(fields.name).inputValue(), await maker.getByLabel(fields.price).inputValue()], ['One too many', '$1'])
  },
}
