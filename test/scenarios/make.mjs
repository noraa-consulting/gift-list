// Making a list: M1 to M6
import { readFileSync } from 'node:fs'
import { qrDrawing } from '../../public/qr.js'
import { add, button, copied, fields, fill, getIt, heading, home, inDialog, makeByHand, makeList, news, reads, row, saveDetails, savesFrom, second, site, status, toAdd, toMake } from './helpers.mjs'

const editing = p => toAdd(p).isVisible()

export default {
  async 'M1-1'(t) {
    const maker = await t.visit(site), details = { title: 'Priya’s new flat', when: 'Party on Friday 5 June', note: 'Small kitchen!' }
    await makeByHand(maker, details)
    await t.check('the maker lands on their list, ready to add a gift', async () => await heading(maker, details.title).isVisible() && await maker.getByLabel(fields.name).isEditable())
    const friend = await t.visit(maker.url())
    await heading(friend, details.title).waitFor()
    await t.check('a friend sees the same name, date and note', async () => (await Promise.all(Object.values(details).map(d => reads(friend, d)))).every(Boolean))
    await t.check('a friend is told there’s nothing on it yet', () => reads(friend, 'Nothing on this list yet'))
  },

  async 'M1-2'(t) {
    const p = await t.visit(site), saved = savesFrom(p)
    await fill(p, { when: 'Sunday', note: 'Bring cake' })
    const kept = async () => await p.getByLabel(fields.when).inputValue() === 'Sunday' && await p.getByLabel(fields.note).inputValue() === 'Bring cake'
    const title = p.getByLabel(fields.title)
    await toMake(p).click()
    await t.check('with no name, the browser asks for one, at the right box', () => title.evaluate(e => e.validity.valueMissing && !!e.validationMessage && document.activeElement === e))
    await t.check('and the rest of what was typed is still there', kept)
    await title.fill('   '); await toMake(p).click()
    await t.check('with only spaces, the page asks for a name', async () => /give your list a name/i.test(await status(p).innerText()))
    await t.check('and the rest is still there again', kept)
    await t.check('no list was made', saved.length === 0 && new URL(p.url()).hash === '')
  },

  async 'M2-1'(t) {
    const p = await t.visit(site), asks = {}
    for (const look of ['Any occasion', 'Birthday', 'Christmas', 'Wedding', 'Anniversary']) { await fill(p, { look }); asks[look] = await p.locator('#details-form').getByRole('spinbutton').count() }
    t.same('only birthday and anniversary ask for a number', asks, { 'Any occasion': 0, Birthday: 1, Christmas: 0, Wedding: 0, Anniversary: 1 })
    await makeByHand(p, { title: 'Theo is turning seven', look: 'Birthday', years: 7 })
    const friend = await t.visit(p.url()); await heading(friend, 'Theo is turning seven').waitFor()
    await t.check('the friends page has the chosen look', friend.locator('body.l-table').isVisible())
    t.same('and one candle for each year', await friend.locator('.flame').count(), 7)
  },

  async 'M2-2'(t) {
    const p = await t.visit(site)
    await fill(p, { title: 'Changed my mind', look: 'Birthday', years: 500 }); await fill(p, { look: 'Any occasion' })
    await toMake(p).click()
    await t.check('the list is made, because the age no longer matters', () => editing(p), { within: 4000 })
  },

  async 'M3-1'(t) {
    const { list, maker } = await t.family({ maker: { copying: true }, friend: false })
    const link = await copied(t, maker, 'Copy link for friends and family')
    await t.check('it says the link was copied', async () => /Link copied/.test(await status(maker).innerText()))
    t.same('what’s copied is the friends link', link, `${site}/${list.friends}`)
    await t.check('and never the maker’s own', !link.includes('edit') && !link.includes(list.own.slice(6)))
    const friend = await t.visit(link); await row(friend, 'Kite').waitFor()
    t.same('a friend has no way to add, change, remove or close anything', await friend.getByRole('button', { name: /^(Add|Change|Take off|Close|Save changes)/ }).count() + await friend.locator('summary', { hasText: /Close|Change/ }).count(), 0)
  },

  async 'M3-2'(t) {
    const refuse = () => { if (navigator.clipboard) navigator.clipboard.writeText = async () => { throw new DOMException('Not allowed', 'NotAllowedError') } }
    const { list, maker } = await t.family({ maker: { setup: refuse }, friend: false })
    const shows = link => () => maker.evaluate(l => [...document.querySelectorAll('#app *')].some(e => e.checkVisibility() && (/^(INPUT|TEXTAREA)$/.test(e.tagName) ? e.value : [...e.childNodes].filter(n => n.nodeType === 3).map(n => n.data).join('')).includes(l)), link)
    for (const [name, what, link] of [['Copy link for friends and family', 'friends', list.friends], ['Copy my own link', 'own', list.own]]) {
      await button(maker, name).click()
      await t.check(`it says it couldn’t copy the ${what} link`, async () => /couldn’t copy/i.test(await status(maker).innerText()))
      await t.check(`the ${what} link is on the page, to press and hold`, shows(link), { within: 1000 })
    }
    await maker.reload(); await toAdd(maker).waitFor()
    await t.check('the reminder to keep your own link safe is still open after a reload', button(maker, 'Copy my own link').isVisible())
  },

  async 'M4-1'(t) {
    const { list, maker } = await t.family({ maker: { copying: true }, friend: false })
    const link = await copied(t, maker, 'Copy my own link')
    const other = await t.visit(link)
    await t.check('the own link opens ready to edit on another device', () => editing(other))
    t.same('the address bar there shows the friends link instead', other.url(), `${site}/${list.friends}`)
    await add(other, { name: 'Globe' }); await news(maker)
    await t.check('a gift added there shows on the first device', () => row(maker, 'Globe').isVisible())
    await other.reload()
    await t.check('after a reload, the other device can still edit', () => editing(other))
  },

  async 'M4-3'(t) {
    const { list, maker } = await t.family({ friend: false, maker: { setup: () => { window.printed = 0; window.print = () => { window.printed++ } } } }), asked = [], shown = what => maker.locator(what).evaluate(e => e.checkVisibility())
    const code = maker.locator('.for-print .code path')
    maker.on('request', r => { if (!/\/(api|qr\.js)/.test(new URL(r.url()).pathname) && !r.url().startsWith('blob:')) asked.push(r.url()) })
    await maker.locator('#own-link').evaluate(e => { e.open = true })
    for (const [name, open, link, spare] of [['the friends link', 'Show QR code', `${site}/${list.friends}`, null], ['the own link', 'Print it as a QR code', `${site}/${list.own}`, `${second}${list.own}`]]) {
      await button(maker, open).click(); await code.waitFor()
      await t.check(`the code holds exactly ${name}`, qrDrawing(link).includes(await code.getAttribute('d')))
      t.same('and the address printed is the same', await maker.locator('.address').allTextContents(), [link, spare].filter(Boolean))
      await button(maker, 'Print a full page').click(); await maker.emulateMedia({ media: 'print' })
      t.same('its page prints, and never the list', [await shown('.for-print .code'), await shown('.paper-head'), await shown('.on-paper'), await shown('#gifts'), await shown('.for-print .act')], [true, true, true, false, false])
      await maker.emulateMedia({ media: null }); t.same('it asked to print once', await maker.evaluate(() => { const n = window.printed; window.printed = 0; return n }), 1)
      for (const [way, plain] of [['Save as a picture', false], ['Save in black and white', true]]) {
        const [file] = await Promise.all([maker.waitForEvent('download'), button(maker, way).click()]), data = readFileSync(await file.path()).toString('base64')
        const grey = await maker.evaluate(async d => { const i = new Image(); i.src = `data:image/png;base64,${d}`; await i.decode(); const c = document.createElement('canvas'); c.width = i.width; c.height = i.height; const g = c.getContext('2d'); g.drawImage(i, 0, 0); return g.getImageData(0, 0, c.width, c.height).data.every((v, n, all) => n % 4 === 3 || ((v === 0 || v === 255) && v === all[n - n % 4])) }, data)
        await t.check(`“${way}” saves that kind of picture`, file.suggestedFilename().endsWith('.png') && file.suggestedFilename().includes('plain') === plain && grey === plain)
      }
      if (spare) await t.check('and says not to share it', () => reads(maker, 'Don’t share it.'))
      await maker.locator('dialog').getByRole('button', { name: 'Close', exact: true }).click()
    }
    await maker.emulateMedia({ media: 'print' }); await t.check('with nothing open, the page prints as before', await shown('#gifts')); await maker.emulateMedia({ media: null })
    t.same('nothing was sent anywhere', asked, [])
  },

  async 'M4-2'(t) {
    const { list, maker } = await t.family({ friend: false })
    const mail = new URL(await maker.getByRole('link', { name: 'Email it to myself' }).getAttribute('href')), body = mail.searchParams.get('body') ?? ''
    await t.check('it starts an email with a clear subject', mail.protocol === 'mailto:' && /my own gift list link/i.test(mail.searchParams.get('subject')))
    await t.check('with a warning not to forward it', /don’t forward/i.test(body))
    const links = body.match(/https?:\/\/\S+/g) ?? []
    t.same('and the own link, here and at the second address', links, [`${site}/${list.own}`, `${second}${list.own}`])
    await t.check('both links open the list for editing', async () => (await Promise.all(links.map(async l => { const p = await t.visit(l); await toAdd(p).waitFor(); return heading(p, 'Family list').isVisible() }))).every(Boolean))
  },

  async 'M5-1'(t) {
    const theirs = await makeList({ title: 'Grandpa’s list', gifts: [{ name: 'Slippers' }] }), p = await t.visit(site)
    await makeByHand(p, { title: 'First list' }); await home(p)
    await makeByHand(p, { title: 'Second list' })
    await p.goto(`${site}/${theirs.friends}`); await row(p, 'Slippers').waitFor(); await home(p)
    const mine = p.getByRole('listitem').filter({ hasText: /You made this|Shared with you/ })
    const shown = async () => (await mine.allInnerTexts()).map(s => s.replace(/\s+/g, ' ').trim())
    t.same('lists are shown newest first, each marked as yours or shared', await shown(), ['Grandpa’s list Shared with you', 'Second list You made this', 'First list You made this'])
    for (const title of ['First list', 'Second list', 'Grandpa’s list']) {
      await p.getByRole('link', { name: title }).click(); await heading(p, title).waitFor()
      await t.check(`${title} opens the right page`, title === 'Grandpa’s list' ? async () => await getIt(p, 'Slippers').isVisible() && !await editing(p) : () => editing(p))
      await home(p)
    }
    await theirs.owner.saveDetails({ title: 'Grandpa turns 80', when: '', note: '', look: 'general', years: null })
    await p.getByRole('link', { name: 'Grandpa’s list' }).click(); await heading(p, 'Grandpa turns 80').waitFor(); await home(p)
    t.same('a list renamed elsewhere shows its new name after it’s opened', (await shown())[0], 'Grandpa turns 80 Shared with you')
  },

  async 'M6-1'(t) {
    const [a, b, c] = await Promise.all(['Spaces around it', 'My own', 'From the second address'].map(title => makeList({ title }))), p = await t.visit(site)
    const box = p.getByLabel('Your link'), open = async link => { await box.fill(link); await button(p, 'Open the list').click() }
    for (const [name, link, title, edits] of [['a friends link with spaces around it', `  ${site}/${a.friends}  `, 'Spaces around it', false], ['an own link', `${site}/${b.own}`, 'My own', true], ['a link at the second address', second + c.friends, 'From the second address', false]]) {
      await open(link); await heading(p, title).waitFor()
      await t.check(`${name} opens the right page, here`, async () => await editing(p) === edits && p.url().startsWith(`${site}/#list-`))
      await home(p)
    }
    for (const [name, link] of [['a cut-off link', `${site}/${a.friends.slice(0, -9)}`], ['plain words', 'my sister’s list']]) {
      await open(link)
      await t.check(`${name}: it says the link doesn’t open a gift list, and part may be missing`, async () => { const s = await status(p).innerText(); return /doesn’t open a gift list/.test(s) && /missing/.test(s) })
      t.same(`${name}: what was pasted stays in the box`, await box.inputValue(), link)
      await p.reload(); await toMake(p).waitFor()
    }
  },

  async 'M6-2'(t) {
    const list = await makeList({ title: 'Family list', gifts: [{ name: 'Kite' }] }), says = p => p.locator('#scan-says'), scan = p => button(p, 'Scan a QR code').click()
    // The browser's own pretend camera, so the site's own rules (_headers) decide whether it may start. Nobody is asked, because the browser used
    // for pull requests has no way to ask
    const watch = () => { if (!navigator.mediaDevices) return; const real = navigator.mediaDevices.getUserMedia.bind(navigator.mediaDevices); window.cameras = []; navigator.mediaDevices.getUserMedia = async how => { const s = await real(how); window.cameras.push(...s.getTracks()); return s } }
    const first = await t.visit(site, { permissions: ['camera'], setup: watch }), on = p => p.evaluate(() => window.cameras.map(c => c.readyState))
    await scan(first); await says(first).getByText(/^(?!Starting)/).waitFor(); t.same('the camera starts', [await says(first).innerText(), await on(first)], ['Looking for a code…', ['live']])
    await inDialog(first, 'Cancel').click(); await t.check('and goes off when the box closes', async () => (await on(first)).join() === 'ended')
    // A camera that sees whatever is in window.code
    const sees = () => { if (!navigator.mediaDevices) return; window.cameras = []; navigator.mediaDevices.getUserMedia = async () => {
      const { qr } = await import('/qr.js'), c = Object.assign(document.createElement('canvas'), { width: 1280, height: 720 }), g = c.getContext('2d')
      const paint = () => { g.fillStyle = '#887'; g.fillRect(0, 0, 1280, 720); if (window.code) { const rows = qr(window.code), dot = Math.floor(600 / (rows.length + 8)); g.save(); g.translate(640, 360); g.rotate(.15); g.translate(-dot * rows.length / 2, -dot * rows.length / 2); g.fillStyle = '#fff'; g.fillRect(-4 * dot, -4 * dot, (rows.length + 8) * dot, (rows.length + 8) * dot); g.fillStyle = '#0b6154'; rows.forEach((r, y) => r.forEach((v, x) => { if (v) g.fillRect(x * dot, y * dot, dot, dot) })); g.restore() } }
      paint(); setInterval(paint, 100); const s = c.captureStream(10); window.cameras.push(...s.getTracks()); return s
    } }
    const show = (p, code) => p.evaluate(c => { window.code = c }, code)
    const friend = await t.visit(site, { setup: sees }), sent = []; friend.on('request', r => { if (r.method() !== 'GET' && !r.url().includes('/api/')) sent.push(r.url()) })
    await scan(friend); await show(friend, 'https://another-site.example/#list-nothing')
    await says(friend).getByText('That code isn’t for a gift list').waitFor(); t.same('a code for another site is refused, and goes nowhere', friend.url(), `${site}/`)
    await show(friend, `${second}christmas-snow${list.friends}`); await heading(friend, 'Family list').waitFor()
    t.same('a friends link opens the list, on this site', friend.url(), `${site}/${list.friends}`); await t.check('as a friend', () => getIt(friend, 'Kite').isVisible())
    await t.check('and the camera is off', async () => (await on(friend)).every(s => s === 'ended')); t.same('no picture was sent', sent, [])
    const phone = await t.visit(site, { setup: sees }); await scan(phone); await show(phone, `${site}/${list.own}`)
    await t.check('an own link opens ready to edit', () => editing(phone))
    for (const [name, words] of [['NotAllowedError', /isn’t allowed to use the camera.*paste the link/], ['NotFoundError', /couldn’t find a camera.*Paste the link/]]) {
      const p = await t.visit(site, { setup: `if (navigator.mediaDevices) navigator.mediaDevices.getUserMedia = async () => { throw new DOMException('', '${name}') }` }); await scan(p)
      await says(p).getByText(/paste the link/i).waitFor(); await t.check(`it says so plainly: ${name}`, async () => words.test(await says(p).innerText()))
    }
  },
}
