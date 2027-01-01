// About pages: A1. (A2 is part of W-4, and covered by test/browser.mjs, test/server.mjs and test/accessibility.mjs.)
import { button, choose, getIt, heading, home, inDialog, makeList, news, pick, removeIt, row, saves, site, status, text, toAdd, toMake } from './helpers.mjs'

// Everything a person could read or hear: words on the page with every part opened, labels, hints and messages.
const words = async p => {
  await p.evaluate(() => { for (const d of document.querySelectorAll('details')) d.open = true })
  return p.evaluate(() => [document.title, document.body.innerText, ...window.heard, ...[...document.querySelectorAll('[aria-label], [placeholder], [title], [alt]')].flatMap(e => ['aria-label', 'placeholder', 'title', 'alt'].map(a => e.getAttribute(a) ?? ''))].join('\n'))
}
const technical = /\b(servers?|sync\w*|cach(e|ed|es|ing)|admin\w*|relays?|keys?|tokens?|errors?|status|http|api|json|urls?|databases?|browser storage|localstorage|hash|undefined|null|nan)\b|\b[45]\d\d\b|\[object/gi

export default {
  async 'A1-1'(t) {
    const list = await makeList({ title: 'Family list', gifts: [{ name: 'Kite' }, { name: 'Cups', quantity: 4 }, { name: 'Lamp' }] }), gone = await makeList({ title: 'Old list' }); await gone.owner.deleteList()
    const maker = await t.visit(list.own), friend = await t.visit(list.friends, { relays: true }), start = await t.visit(site), closed = await t.visit(gone.friends), wrong = await t.visit('#list-abc')
    await Promise.all([toAdd(maker).waitFor(), row(friend, 'Kite').waitFor(), toMake(start).waitFor(), heading(closed, 'This list has been closed').waitFor(), heading(wrong, 'This link doesn’t open a gift list').waitFor()])
    const pages = { start, maker, friend, 'closed list': closed, 'wrong link': wrong }, seen = {}, read = async (name, p) => { seen[name] = `${seen[name] ?? ''}\n${await words(p)}` }
    for (const [name, p] of Object.entries(pages)) { const about = p.locator('#app > .about')
      await t.check(`the foot of the ${name} page leads to how it works`, () => p.locator('.foot').getByRole('link', { name: 'How it works' }).isVisible())
      await t.check(`it says we can’t read lists, and leads to who can see what`, async () => /We can’t read them/.test(await text(about)) && await about.getByRole('link', { name: 'Who can see what' }).getAttribute('href') === 'how-it-works#private')
      await t.check(`and has the switch for keeping pieces, on, with what it means`, async () => await about.getByRole('switch', { name: 'Let this device keep pieces' }).isChecked() && /scrambled pieces.*can’t read them.*5 MB/.test(await text(about.locator('#help-about'))))
      await read(name, p) }

    const how = await t.visit(`${site}/how-it-works`); await heading(how, 'Share a gift list, and nobody buys the same thing twice').waitFor(); await read('how it works', how)

    // Dialogs, messages, and what people see when something goes wrong
    await removeIt(maker, 'Lamp').click(); await read('maker', maker); await inDialog(maker, 'Cancel').click()
    await button(maker, 'Close this list').click(); await read('maker', maker); await inDialog(maker, 'Cancel').click()
    await getIt(friend, 'Cups').click(); await read('friend', friend); await inDialog(friend, 'Cancel').click()
    await list.pick('Kite', 'Sam'); await pick(friend, 'Kite', { wait: false }); await button(friend, 'No, I’m not getting Kite').waitFor(); await read('friend', friend)
    await friend.route(saves, r => r.abort()); await pick(friend, 'Lamp'); await row(friend, 'Lamp').getByText('Not sent yet').waitFor(); await read('friend', friend); await friend.unroute(saves)
    await friend.route(saves, r => (r.request().method() === 'POST' ? r.fulfill({ status: 400, json: {} }) : r.continue())); await button(friend, 'No, I’m not getting Kite').click(); await status(friend).getByText('Something went wrong').waitFor(); await read('friend', friend)
    await removeIt(maker, 'Kite').click(); await inDialog(maker, 'Take it off').click(); await read('maker', maker); await inDialog(maker, 'Keep it on my list').click(); await choose(maker, { see: true, sure: 'Show me' }); await news(maker); await read('maker', maker)
    for (const [name, all] of Object.entries(seen)) t.same(`no technical words on the ${name} page`, [...new Set(all.replaceAll(/works like a house key/g, '').match(technical) ?? [])], [])

    await start.getByRole('link', { name: 'Who can see what' }).click(); await t.check('“Who can see what” opens at that part', async () => start.url().endsWith('/how-it-works#private') && await start.getByRole('heading', { name: 'What can still be seen?' }).isVisible())
    await start.getByRole('link', { name: 'For nerds' }).click(); await heading(start, 'For nerds').waitFor()
    await t.check('the foot of the page for nerds leads to how it works', () => start.locator('.foot').getByRole('link', { name: 'How it works' }).isVisible())
    await home(start)
  },
}
