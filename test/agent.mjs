// An AI assistant in the browser, helping someone who makes a list and then someone who buys from it. `--real` uses the browser's own WebMCP
// instead of a stand-in, and says so if it has none.
import assert from 'node:assert/strict'
import { friendTools, shopperTools } from '../public/agent.js'
import { copyProject, noRelays, openBrowser, start, suite } from './site.mjs'
const port = 8919, site = `http://localhost:${port}`, real = process.argv.includes('--real')
// The parts of Chrome's document.modelContext that the page and this test use.
const standIn = () => {
  const tools = new Map()
  Object.defineProperty(document, 'modelContext', { value: {
    async registerTool(t, { signal } = {}) { if (tools.has(t.name) || !t.description || !/^[\w.-]{1,128}$/.test(t.name)) throw new DOMException(`bad tool ${t.name}`, 'InvalidStateError'); if (signal?.aborted) return; tools.set(t.name, t); signal?.addEventListener('abort', () => { if (tools.get(t.name) === t) tools.delete(t.name) }) },
    async getTools() { return [...tools.values()] },
    async executeTool(t, given) { try { return JSON.stringify(await tools.get(t.name).execute(given, {})) } catch { throw new Error('Tool execution failed.') } },
  } })
}
await suite(async check => {
  const { dir, allowManySaves } = copyProject('agent'); allowManySaves()
  await start(port, { key: '2'.repeat(64), cwd: dir })
  const browser = await openBrowser({ args: real ? ['--enable-features=WebMCPTesting,WebMCP', '--enable-experimental-web-platform-features'] : [] })
  const errors = [], person = async () => {
    const c = await browser.newContext(); await noRelays(c)
    if (!real) await c.addInitScript(standIn)
    const p = await c.newPage(); p.on('pageerror', e => errors.push(e.message)); p.on('console', m => { if (['error', 'warning'].includes(m.type()) && !/404|WebSocket/.test(m.text())) errors.push(m.text()) }); return p
  }
  const names = p => p.evaluate(async () => (await document.modelContext.getTools()).map(t => t.name).sort().join())
  const has = async (p, name) => { for (let i = 0; !(await names(p)).split(',').includes(name); i++) { if (i > 80) throw new Error(`no tool ${name}`); await p.waitForTimeout(50) } }
  const use = (p, name, given = {}) => p.evaluate(async ([name, given]) => {
    try { const t = (await document.modelContext.getTools()).find(t => t.name === name), out = await document.modelContext.executeTool(t, given); return typeof out === 'string' ? JSON.parse(out) : out } catch (err) { return { error: err.message } }
  }, [name, given])

  const maker = await person(), friend = await person()
  await maker.goto(site)
  if (real && !await maker.evaluate(() => 'modelContext' in document)) { console.log(`This browser (${browser.version()}) has no WebMCP, so there was nothing to check`); process.exitCode = 2; throw new Error('no WebMCP') }
  await has(maker, 'make_gift_list'); check('the start page only offers to make a list', await names(maker) === 'make_gift_list')
  const made = await use(maker, 'make_gift_list', { title: 'Robin’s Christmas', occasion: 'christmas', date: '25 December' })
  await has(maker, 'add_gift'); check('a list is made and opened', /#list-/.test(made.link_for_friends_and_family) && await maker.textContent('#title') === 'Robin’s Christmas')
  check('the link that can change the list is never handed over', !JSON.stringify(made).includes('#edit-'))
  await use(maker, 'add_gift', { name: 'A blue kite', price: '$20' }); await use(maker, 'add_gift', { name: 'Mugs', how_many: 4, link: 'https://shop.example/mugs' })
  const first = await use(maker, 'read_gift_list'), kite = first.gifts.find(g => /kite/.test(g.name)), mugs = first.gifts.find(g => g.name === 'Mugs')
  check('gifts are added, and show on the page', first.gifts.length === 2 && mugs.wanted === 4 && await maker.locator('#gifts li h3').count() === 2)

  await friend.goto(made.link_for_friends_and_family); await has(friend, 'say_getting_gift')
  check('a friend can’t be helped to change the list', await names(friend) === 'hold_gift,read_gift_list,say_getting_gift,say_not_getting_gift')
  const said = await use(friend, 'say_getting_gift', { gift_id: mugs.gift_id, how_many: 3, their_name: 'Sam' }), after = (await use(friend, 'read_gift_list')).gifts.find(g => g.name === 'Mugs')
  check('a friend’s choice is recorded, and shown on the page', /You’re getting this/.test(said.result) && after.still_needed === 1 && after.this_person_is_getting === 3 && /You’re getting 3/.test(await friend.textContent('#gifts')))
  check('picking the same gift twice is refused', /already picked/.test((await use(friend, 'say_getting_gift', { gift_id: mugs.gift_id })).not_done))
  const other = await person(); await other.goto(made.link_for_friends_and_family); await has(other, 'say_getting_gift')
  check('and nobody can pick more than are needed', /Only 1 still needed/.test((await use(other, 'say_getting_gift', { gift_id: mugs.gift_id, how_many: 2 })).not_done))

  const heldNow = async p => (await use(p, 'read_gift_list')).gifts.find(g => g.name === 'Mugs')
  check('a gift can be held, and still counts as needed', /You’re holding/.test((await use(other, 'hold_gift', { gift_id: mugs.gift_id })).result) && (await heldNow(other)).still_needed === 1 && (await heldNow(other)).on_hold[0].by_this_person === true)
  const third = await person(); await third.goto(made.link_for_friends_and_family); await has(third, 'say_getting_gift')
  check('nobody else can take it meanwhile', /holding this/.test((await use(third, 'say_getting_gift', { gift_id: mugs.gift_id })).not_done))
  await use(other, 'say_not_getting_gift', { gift_id: mugs.gift_id }); check('until it’s let go', !(await heldNow(other)).on_hold)

  await use(other, 'hold_gift', { gift_id: mugs.gift_id, their_name: 'Alex' }); check('holding it twice is refused', /already holding/.test((await use(other, 'hold_gift', { gift_id: mugs.gift_id })).not_done))
  await other.goto(`${site}/#shopping`); await has(other, 'read_shopping_list')
  check('the shopping list has its own tools', await names(other) === 'read_shopping_list,say_bought_gift,stop_holding_gift')
  const shop = async () => (await use(other, 'read_shopping_list')).lists, [held] = await shop(), ids = { list_id: held.list_id, gift_id: held.gifts[0].gift_id }
  check('it says what’s held, on whose list and until when', held.title === 'Robin’s Christmas' && held.gifts.length === 1 && held.gifts[0].name === 'Mugs' && held.gifts[0].holding === 1 && Date.parse(held.gifts[0].until) > Date.now() && !JSON.stringify(held).includes('#list-'))
  check('a gift that isn’t on it is refused', /isn’t on the shopping list/.test((await use(other, 'say_bought_gift', { ...ids, gift_id: kite.gift_id })).not_done))
  check('something held can be marked as bought, once', /You’re getting this/.test((await use(other, 'say_bought_gift', ids)).result) && (await shop())[0].gifts[0].bought === 1 && /already marked/.test((await use(other, 'say_bought_gift', ids)).not_done))
  check('or let go', /Someone else can get it/.test((await use(other, 'stop_holding_gift', ids)).result) && (await shop()).length === 0)
  await third.reload(); await has(third, 'hold_gift'); await use(third, 'hold_gift', { gift_id: kite.gift_id, their_name: 'Kim' })
  await use(third, 'say_getting_gift', { gift_id: kite.gift_id }); await other.goto(made.link_for_friends_and_family); await has(other, 'read_gift_list')
  check('buying what they hold keeps the name they gave', /Kim is getting this/.test(await other.textContent('#gifts')))
  const over = { id: 'g', name: 'Hat', quantity: 2, choices: [], claims: [], holds: [], free: 2, remaining: 2, ended: { name: '', quantity: 1 } }, view = { details: {}, items: [over] }
  check('and an assistant is told when their hold has ended', (await friendTools({ view: () => view })[0].run()).gifts[0].their_hold_has_ended === true && (await shopperTools({ lists: () => [{ list_id: 'l', items: [over] }], missed: () => ['Eve’s list'] })[0].run()).lists[0].gifts[0].still_available === 2)
  await use(third, 'say_not_getting_gift', { gift_id: kite.gift_id })

  const shows = await use(maker, 'show_qr_code'); check('an assistant can put the QR code for friends and family on the page', /on the page/.test(shows.result) && /For friends and family/.test(await maker.textContent('dialog[open]')) && !(await maker.textContent('dialog[open]')).includes('#edit-'))
  check('but not over something the person has open', /something else/.test((await use(maker, 'show_qr_code')).not_done)); await maker.getByRole('button', { name: 'Close', exact: true }).last().click()
  for (const [look, plain] of [['in_the_lists_look', false], ['black_and_white', true]]) {
    const [file, out] = await Promise.all([maker.waitForEvent('download'), use(maker, 'show_qr_code', { save_picture: look })])
    check(`and save it as a picture: ${look}`, /Saved/.test(out.result) && file.suggestedFilename() === `Robins Christmas - for friends and family${plain ? ' - plain' : ''}.png`); await maker.keyboard.press('Escape')
  }

  const own = new URL(await maker.getAttribute('#mail-own', 'href')).searchParams.get('body').match(/#edit-\S+/)[0], laptop = await person(); await laptop.goto(`${site}/${own}`); await has(laptop, 'change_gift')
  check('the maker’s own link lets an assistant change the list on another device', /Saved/.test((await use(laptop, 'change_gift', { gift_id: kite.gift_id, price: '$25' })).result) && !(await names(laptop)).includes('say_getting_gift'))
  await use(laptop, 'change_gift', { gift_id: kite.gift_id, price: '$20' })
  check('a friend’s assistant that tries anyway gets nowhere', (await use(friend, 'change_gift', { gift_id: kite.gift_id, name: 'Taken over' }))?.result === undefined && (await use(laptop, 'read_gift_list')).gifts.some(g => g.name === 'A blue kite'))

  await use(laptop, 'change_gift', { gift_id: kite.gift_id, priority: 'nice_to_have' }); check('and say what matters least, which goes last', (await use(laptop, 'read_gift_list')).gifts.at(-1).priority === 'nice_to_have' && /Kite|kite/.test(await laptop.locator('#gifts li h3').last().textContent()))
  await use(laptop, 'change_gift', { gift_id: kite.gift_id, priority: 'normal' })
  await use(laptop, 'add_gift', { name: 'Small tent', price: '$80', other_choices: [{ name: 'Big tent', link: 'https://shop.example/big' }] })
  await friend.reload(); await has(friend, 'say_getting_gift')
  const tent = (await use(friend, 'read_gift_list')).gifts.find(g => g.only_one_of_these), big = tent.only_one_of_these.find(c => c.name === 'Big tent')
  check('a gift can be one of several, and the friend has to say which', /choice_id/.test((await use(friend, 'say_getting_gift', { gift_id: tent.gift_id })).not_done) && /You’re getting/.test((await use(friend, 'say_getting_gift', { gift_id: tent.gift_id, choice_id: big.choice_id })).result) && /You’re getting Big tent/.test(await friend.textContent('#gifts')))
  await use(friend, 'say_not_getting_gift', { gift_id: tent.gift_id })
  await use(laptop, 'change_gift', { gift_id: tent.gift_id, other_choices: [] })
  check('and an empty list makes it an ordinary gift again', !(await use(laptop, 'read_gift_list')).gifts.some(g => g.only_one_of_these))
  const goes = use(laptop, 'remove_gift', { gift_id: tent.gift_id }); await laptop.click('dialog button[value=yes]'); await goes

  await maker.reload(); await has(maker, 'read_gift_list'); await maker.waitForTimeout(300)
  // The sentence about where to look has to be word for word what it was before anything was picked.
  const { what_has_been_picked: pointer, ...secret } = await use(maker, 'read_gift_list')
  check('the maker’s assistant isn’t told what’s been picked', pointer && pointer === first.what_has_been_picked && !/Sam|still_needed|getting|remaining|claims/.test(JSON.stringify(secret)))
  await use(maker, 'change_gift', { gift_id: kite.gift_id, name: 'A red kite' }); await use(maker, 'change_list_details', { note: 'No socks' })
  const changed = await use(maker, 'read_gift_list')
  check('changing one thing leaves the rest alone', changed.note === 'No socks' && changed.title === 'Robin’s Christmas' && changed.gifts.some(g => g.name === 'A red kite' && g.price === '$20') && await maker.evaluate(() => document.body.classList.contains('l-hanging')))
  const no = use(maker, 'remove_gift', { gift_id: kite.gift_id }); await maker.click('dialog button[value=no]'); check('taking a gift off waits for the person, who can say no', /Kept/.test((await no).result) && await maker.locator('#gifts li h3').count() === 2)
  const yes = use(maker, 'remove_gift', { gift_id: kite.gift_id }); await maker.click('dialog button[value=yes]'); check('or yes', /Taken off/.test((await yes).result) && await maker.locator('#gifts li h3').count() === 1)
  for (const [given, why] of [[{}, /"name" is needed/], [{ name: 'x', how_many: 0 }, /whole number/], [{ name: 'x', link: 'javascript:alert(1)' }, /https/], [{ name: 'x', colour: 'red' }, /isn't something/]]) assert.match((await use(maker, 'add_gift', given)).not_done, why)
  check('mistakes are explained, and change nothing', (await use(maker, 'read_gift_list')).gifts.length === 1)
  await use(friend, 'say_not_getting_gift', { gift_id: mugs.gift_id }); check('a friend can change their mind', (await use(friend, 'read_gift_list')).gifts.find(g => g.name === 'Mugs').still_needed === 4)
  const told = (await use(maker, 'read_gift_list')).what_has_been_picked
  await use(friend, 'say_getting_gift', { gift_id: mugs.gift_id, their_name: 'Sam' }); await maker.reload(); await has(maker, 'read_gift_list')
  check('asked what’s been picked, an assistant learns where the person can look, and nothing else', /switching on “Show who’s getting what”/.test(told) && (await use(maker, 'read_gift_list')).what_has_been_picked === told && await maker.getByText('Show who’s getting what').count() === 1)
  const stay = use(maker, 'close_gift_list'); await maker.waitForSelector('dialog[open]')
  check('before a list is closed, the page says what that means', /including you.*erased.*can’t be undone/.test(await maker.textContent('dialog')))
  await maker.click('dialog button[value=no]'); check('closing waits for the person, who can say no', /keep the list open/.test((await stay).result) && (await use(friend, 'read_gift_list')).gifts.length === 1)
  const shut = use(maker, 'close_gift_list'); await maker.waitForSelector('dialog[open]'); await friend.reload(); await has(friend, 'read_gift_list'); check('nothing is closed before they answer', (await use(friend, 'read_gift_list')).gifts.length === 1)
  await maker.click('dialog button[value=yes]'); check('or yes, and the assistant hears that it’s closed', /Your list is closed/.test((await shut).result))
  await maker.waitForSelector('#link-form', { state: 'attached' }); await friend.reload(); await friend.waitForFunction(() => /has been closed/.test(document.querySelector('h1')?.textContent)); check('and then nobody can open it', true)
  await friend.goto(site + '/#nerds'); await friend.waitForTimeout(400); check('tools go away with the page they belong to', await names(friend) === '')
  const unexpected = errors.filter(e => !/410 \(Gone\)/.test(e)) // the closed list, opened by the friend
  check('no errors on any page', unexpected.length === 0 || (console.log(errors), false))
})
