// About pages: A1. (A2 is part of W-4, and covered by test/browser.mjs, test/server.mjs and test/accessibility.mjs.)
import { button, getIt, heading, home, inDialog, makeList, news, pick, removeIt, row, saves, site, status, toAdd, toMake } from './helpers.mjs'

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
    for (const [name, p] of Object.entries(pages)) { await t.check(`“How this site works” is at the foot of the ${name} page`, () => p.locator('#app > .about').getByText('How this site works').isVisible()); await read(name, p) }

    // Dialogs, messages, and what people see when something goes wrong
    await removeIt(maker, 'Lamp').click(); await read('maker', maker); await inDialog(maker, 'Cancel').click()
    await button(maker, 'Close this list').click(); await read('maker', maker); await inDialog(maker, 'Cancel').click()
    await getIt(friend, 'Cups').click(); await read('friend', friend); await inDialog(friend, 'Cancel').click()
    await list.pick('Kite', 'Sam'); await pick(friend, 'Kite', { wait: false }); await button(friend, 'No, I’m not getting Kite').waitFor(); await read('friend', friend)
    await friend.route(saves, r => r.abort()); await pick(friend, 'Lamp'); await row(friend, 'Lamp').getByText('Not sent yet').waitFor(); await read('friend', friend); await friend.unroute(saves)
    await friend.route(saves, r => (r.request().method() === 'POST' ? r.fulfill({ status: 400, json: {} }) : r.continue())); await button(friend, 'No, I’m not getting Kite').click(); await status(friend).getByText('Something went wrong').waitFor(); await read('friend', friend)
    await maker.getByRole('switch', { name: 'Show who’s getting what' }).check(); await news(maker); await read('maker', maker)
    for (const [name, all] of Object.entries(seen)) t.same(`no technical words on the ${name} page`, [...new Set(all.replaceAll(/works like a house key/g, '').match(technical) ?? [])], [])

    await start.getByRole('link', { name: 'For nerds' }).click(); await heading(start, 'For nerds').waitFor()
    await t.check('“How this site works” is at the foot of the page for nerds', () => start.locator('#app > .about').getByText('How this site works').isVisible())
    await home(start)
  },
}
