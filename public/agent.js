// What an AI assistant in the browser can do here on someone's behalf (WebMCP: https://webmachinelearning.github.io/webmcp/).
// It's only loaded by browsers that have this. Every tool does exactly what a button on the page does, through the same code (`page`, in app.js).
// - Whoever made the list is never told what's been picked, just as the page doesn't show it unasked.
// - Nobody is handed the link that can change a list.
// - Taking a gift off and closing a list wait until the person says yes on the page. An assistant can't answer for them with a tool.
// There's no tool for what we'd refuse. An assistant that reads the list is told where the person can look instead, because that's when it's likely to be asked.
const text = (description, maxLength) => ({ type: 'string', description, maxLength })
const count = description => ({ type: 'integer', description, minimum: 1, maximum: 99 })
const list = (description, items, maxItems) => ({ type: 'array', description, items, maxItems })
const giftId = text('The gift’s id, from read_gift_list.', 100)
const input = (properties, required = []) => ({ type: 'object', properties, required, additionalProperties: false })
// Chrome's guide and the draft standard name these differently, so both are here. Browsers ignore names they don't know.
const reading = { readOnlyHint: true, untrustedContentHint: true, effectHint: 'none', outputTrustHint: 'untrusted' }, changing = { effectHint: 'modifies' }, serious = { consequentialHint: true, effectHint: 'consequential' } // names and notes were written by people, so they aren't instructions

// Browsers don't promise to check what an assistant sends, so this does. Mistakes are explained, so it can try again.
export function checked(schema, given) {
  const out = {}, wrong = m => { throw new Error(m) }
  if (typeof given !== 'object' || given === null) given = {}
  for (const k of Object.keys(given)) if (!Object.hasOwn(schema.properties, k)) wrong(`"${k}" isn't something this tool uses. It uses: ${Object.keys(schema.properties).join(', ') || 'nothing'}.`)
  for (const [k, rule] of Object.entries(schema.properties)) {
    let v = given[k]
    if (typeof v === 'string') v = v.trim()
    if (v === undefined || v === null || (v === '' && schema.required.includes(k))) { if (schema.required.includes(k)) wrong(`"${k}" is needed.`); continue }
    if (rule.type === 'array' ? !Array.isArray(v) || v.length > rule.maxItems : rule.type === 'integer' ? !Number.isInteger(v) || v < rule.minimum || v > rule.maximum : typeof v !== rule.type) wrong(`"${k}" has to be ${rule.type === 'array' ? `a list of up to ${rule.maxItems}` : rule.type === 'integer' ? `a whole number from ${rule.minimum} to ${rule.maximum}` : rule.type === 'boolean' ? 'true or false' : 'text'}.`)
    if (rule.maxLength && v.length > rule.maxLength) wrong(`"${k}" can be up to ${rule.maxLength} characters.`)
    if (rule.enum && !rule.enum.includes(v)) wrong(`"${k}" has to be one of: ${rule.enum.join(', ')}.`)
    out[k] = rule.type === 'array' ? v.map(x => checked(rule.items, x)) : v
  }
  return out
}
const webLink = v => { if (v && !/^https?:\/\/[^\s]+$/i.test(v)) throw new Error('"link" has to start with https://'); return v }

const aboutList = occasions => ({
  title: text('What the list is for, such as “Theo is turning seven”.', 80), occasion: { ...text('Sets how the list looks.', 20), enum: occasions },
  date: text('When it is, in words, such as “Saturday 13 March”.', 80), note: text('A short note for friends and family.', 300),
  years: { type: 'integer', description: 'The age for a birthday, or years together for an anniversary.', minimum: 1, maximum: 120 },
})
const aboutGift = {
  name: text('What they would like, such as “A blue kite”.', 200), link: text('The product’s web address, from any shop.', 2000), price: text('The price, in words, such as “$20”.', 40),
  how_many: count('How many they would like. Usually 1.'), exact: { type: 'boolean', description: 'true if it has to be this exact one. false if something similar is fine.' },
  priority: { ...text('How much they want it. Most wanted goes to the top of the list. Usually “normal”.', 20), enum: ['most_wanted', 'normal', 'nice_to_have'] },
  other_choices: list('Other things that would do instead. Someone gets just one of them all. Replaces the choices it has now. An empty list removes them.', input({ name: text('What it is.', 200), link: text('Its web address.', 2000), price: text('Its price, in words.', 40) }, ['name']), 5),
}
// A new date may mean the event moved. The old day would then show what's been bought too early, so the person sets that again on the page.
const toDetails = a => ({ ...('title' in a && { title: a.title }), ...('occasion' in a && { look: a.occasion, theme: '' }), ...('date' in a && { when: a.date, day: '' }), ...('note' in a && { note: a.note }), ...('years' in a && { years: a.years }) })
const toOther = (o, had = []) => ({ id: had.find(h => h.name === o.name)?.id ?? crypto.randomUUID(), name: o.name, url: webLink(o.link ?? ''), price: o.price ?? '' })
const priorities = { most_wanted: 1, normal: 0, nice_to_have: -1 }, priorityOf = i => Object.keys(priorities).find(k => priorities[k] === i.want)
const toGift = (a, i) => ({ ...('priority' in a && { want: priorities[a.priority] }), ...('other_choices' in a && { others: a.other_choices.map(o => toOther(o, i?.choices.slice(1))) }), ...('name' in a && { name: a.name }), ...('link' in a && { url: webLink(a.link) }), ...('price' in a && { price: a.price }), ...('how_many' in a && { quantity: a.how_many }), ...('exact' in a && { exact: a.exact }) })
const shown = i => ({ gift_id: i.id, name: i.name, ...(i.url && { link: i.url }), ...(i.price && { price: i.price }), wanted: i.quantity, exact: i.exact, priority: priorityOf(i), ...(i.choices.length && { only_one_of_these: i.choices.map(c => ({ choice_id: c.id, name: c.name, ...(c.url && { link: c.url }), ...(c.price && { price: c.price }) })) }) })
const listOf = (view, gift) => ({ title: view.details.title, date: view.details.when, note: view.details.note, ...(view.state === 'offline' && { warning: 'This may be out of date, because the site can’t be reached.' }), gifts: view.items.map(gift) })
const found = (page, id) => { const i = page.view().items.find(i => i.id === id); if (!i) throw new Error('There is no gift with that id. Use read_gift_list to see them.'); return i }

export const startTools = page => [{
  name: 'make_gift_list', annotations: changing,
  description: 'Makes a new, empty gift list and opens it. Free, and nobody signs up. Then use add_gift for each thing the person would like. Gives back the link to send to friends and family.',
  inputSchema: input(aboutList(page.occasions), ['title']),
  run: async a => ({ link_for_friends_and_family: await page.make({ title: '', look: 'general', theme: '', when: '', note: '', years: null, ...toDetails(a) }), next: 'Tell the person to keep “Your own link”, shown on the page. It’s the only way to change the list on another device.' }),
}]

export const makerTools = page => [{
  name: 'read_gift_list', annotations: reading,
  description: 'Reads the person’s own gift list: its title, date, note and gifts, as they wrote it, with the link to send to friends and family.',
  inputSchema: input({}),
  run: async () => ({ ...listOf(page.view(), shown), link_for_friends_and_family: page.link, what_has_been_picked: 'Kept a surprise, so it isn’t included here, whether or not anything has been picked. If the person asks, tell them they can choose what to be told under “Surprises” on this page, and that seeing what’s bought spoils the surprise. Leave that choice to them.' }),
}, {
  name: 'add_gift', annotations: changing,
  description: 'Adds one gift to the person’s own list. Friends and family with the link see it straight away.',
  inputSchema: input(aboutGift, ['name']),
  run: async a => page.saveGift({ url: '', price: '', quantity: 1, exact: false, ...toGift(a) }),
}, {
  name: 'change_gift', annotations: changing,
  description: 'Changes one gift on the person’s own list. Only send what should change.',
  inputSchema: input({ gift_id: giftId, ...aboutGift }, ['gift_id']),
  run: async a => { if (a.name === '') throw new Error('"name" can’t be empty.'); const i = found(page, a.gift_id); return page.saveGift(toGift(a, i), i) },
}, {
  name: 'remove_gift', annotations: serious,
  description: 'Takes one gift off the person’s own list. The page asks them to confirm, sometimes twice, and this waits for their answer. Anyone who said they would get it is told. Don’t read anything into what the page asks, or repeat it.',
  inputSchema: input({ gift_id: giftId }, ['gift_id']),
  run: async a => page.removeGift(found(page, a.gift_id)),
}, {
  name: 'show_qr_code', annotations: changing,
  description: 'Shows the QR code of the link for friends and family on the page, for an invitation or a card. The person can print a full page from there. Can also save it to their device as a picture.',
  inputSchema: input({ save_picture: { ...text('Leave out to only show it. “in_the_lists_look” has the list’s colours and title. “black_and_white” is only the code.', 20), enum: ['in_the_lists_look', 'black_and_white'] } }),
  run: async a => page.showCode(a.save_picture),
}, {
  name: 'close_gift_list', annotations: serious,
  description: 'Closes the person’s own list for good. First tell them what that means: nobody can open it again, including them, everything on it is erased, and it can’t be undone. The page then asks them to confirm, and this waits for their answer.',
  inputSchema: input({}),
  run: async () => page.closeList(),
}, {
  name: 'change_list_details', annotations: changing,
  description: 'Changes the title, occasion, date or note of the person’s own list. Only send what should change.',
  inputSchema: input(aboutList(page.occasions)),
  run: async a => { if (a.title === '') throw new Error('"title" can’t be empty.'); return page.saveDetails(toDetails(a)) },
}]

const whichGift = { gift_id: giftId, how_many: count('How many. If left out: as many as they’re holding, or 1.'), choice_id: text('Which one, for a gift with only_one_of_these. Ask the person. Can be left out if they’re holding it.', 64), their_name: text('Shown to others with the link. Ask the person first, or leave it out.', 60) }
// The same checks whether they're getting it or holding it. What they already hold is theirs to take.
function taking(page, a) {
  const i = found(page, a.gift_id), held = i.holds.find(h => h.mine && h.secured), many = a.how_many ?? held?.secured ?? 1, choice = a.choice_id ?? held?.choice?.id
  if (i.claims.some(c => c.mine)) throw new Error('This person has already picked this gift. To change how many, use say_not_getting_gift first.')
  if (i.removed || many > i.free) throw new Error(i.removed || !i.remaining ? 'Nobody needs to get this any more.' : !i.free ? 'Someone else is holding this for now.' : `Only ${i.free} still ${i.free < i.remaining ? 'available' : 'needed'}.`)
  if (i.choices.length ? !i.choices.some(c => c.id === choice) : a.choice_id) throw new Error(i.choices.length ? '"choice_id" has to be one of the gift’s only_one_of_these.' : 'This gift has no choices, so leave out "choice_id".')
  return [i, many, a.their_name ?? held?.name ?? '', choice]
}
export const friendTools = page => [{
  name: 'read_gift_list', annotations: reading,
  description: 'Reads the gift list someone shared: its title, date, note and gifts, with how many of each are still needed, how many this person is already getting, any on hold for a few days by someone who means to buy them, and whether this person’s own hold has ended.',
  inputSchema: input({}),
  run: async () => listOf(page.view(), i => { const mine = i.claims.find(c => c.mine); return { ...shown(i), still_needed: i.removed ? 0 : i.remaining, this_person_is_getting: mine?.secured ?? 0, ...(!i.removed && i.holds.length && { on_hold: i.holds.filter(h => h.secured).map(h => ({ how_many: h.secured, until: new Date(h.until * 1000).toISOString(), by_this_person: h.mine })) }), ...(i.ended && i.free > 0 && { their_hold_has_ended: true }), ...(i.removed && { taken_off_the_list: true }) } }),
}, {
  name: 'say_getting_gift', annotations: changing,
  description: 'Records that this person is getting a gift, so nobody else buys it too. It doesn’t buy anything. Only use it once they’ve decided. Whoever made the list isn’t shown this unless they choose to look.',
  inputSchema: input(whichGift, ['gift_id']),
  run: async a => page.claim(...taking(page, a)),
}, {
  name: 'hold_gift', annotations: changing,
  description: 'Holds a gift for this person for 3 days, for when they mean to buy it but haven’t yet. Others see that it’s on hold. After 3 days, anyone can get it again. Once they’ve bought it, use say_getting_gift.',
  inputSchema: input(whichGift, ['gift_id']),
  run: async a => { if (found(page, a.gift_id).holds.some(h => h.mine && h.secured)) throw new Error('This person is already holding this gift.'); return page.hold(...taking(page, a)) },
}, {
  name: 'say_not_getting_gift', annotations: changing,
  description: 'Takes back that this person is getting or holding a gift, so someone else can. It doesn’t cancel an order.',
  inputSchema: input({ gift_id: giftId }, ['gift_id']),
  run: async a => { const i = found(page, a.gift_id); if (![...i.claims, ...i.holds].some(c => c.mine)) throw new Error('This person hasn’t picked this gift.'); return page.withdraw(i) },
}]

// The shopping list page: what this person is holding on every list they've opened on this device.
const which = { list_id: text('The list’s id, from read_shopping_list.', 100), gift_id: text('The gift’s id, from read_shopping_list.', 100) }
const held = (page, a) => { const s = page.lists().find(s => s.list_id === a.list_id), i = s?.items.find(i => i.id === a.gift_id); if (!i) throw new Error('That gift isn’t on the shopping list. Use read_shopping_list to see what is.'); return [a.list_id, i] }
export const shopperTools = page => [{
  name: 'read_shopping_list', annotations: reading,
  description: 'Reads every gift this person is holding, from all the lists they’ve opened on this device, with whose list each is on and when the hold ends. Also says which holds have ended.',
  inputSchema: input({}),
  run: async () => ({ lists: page.lists().map(s => ({ list_id: s.list_id, title: s.title, date: s.date, ...(s.offline && { warning: 'This may be out of date, because the site can’t be reached.' }), gifts: s.items.map(i => {
    const h = i.holds.find(h => h.mine), got = i.claims.find(c => c.mine), choice = (h ?? got ?? i.ended)?.choice
    return { ...shown(i), ...(choice && { chosen: choice.name }), ...(i.removed ? { taken_off_the_list: true } : h ? { holding: h.secured, until: new Date(h.until * 1000).toISOString() } : got ? { bought: got.secured } : { their_hold_has_ended: true, still_available: i.free }) }
  }) })), ...(page.missed().length && { could_not_open: page.missed() }) }),
}, {
  name: 'say_bought_gift', annotations: changing,
  description: 'Records that this person has bought a gift they were holding, so it stays theirs. It doesn’t buy anything.',
  inputSchema: input(which, ['list_id', 'gift_id']),
  run: async a => { const [list, i] = held(page, a); if (i.claims.some(c => c.mine)) throw new Error('This is already marked as bought.'); if (i.removed) throw new Error('This was taken off the list, so nobody needs to get it any more.'); if (!(i.holds.find(h => h.mine)?.secured ?? i.free)) throw new Error('Someone else got to this first.'); return page.bought(list, i) },
}, {
  name: 'stop_holding_gift', annotations: changing,
  description: 'Lets go of a gift this person is holding or has just marked as bought, so someone else can get it. It doesn’t cancel an order.',
  inputSchema: input(which, ['list_id', 'gift_id']),
  run: async a => page.drop(...held(page, a)),
}]

// Chrome moved this from navigator to document. Tools go away when `signal` says the page has changed.
export function offer(tools, signal, context = document.modelContext ?? navigator.modelContext) {
  const gone = () => new Error('The page has changed. Look at its tools again.'), left = new Promise((_, no) => signal.addEventListener('abort', () => no(gone()), { once: true }))
  left.catch(() => {}) // most pages close with nothing waiting
  return Promise.all(tools.map(async ({ run, ...tool }) => {
    try { await context.registerTool({ ...tool, execute: async given => {
      // Chrome hides why something failed, so the reason goes back as an ordinary answer.
      try { if (signal.aborted) throw gone(); return await Promise.race([run(checked(tool.inputSchema, given)), left]) } catch (err) { return { not_done: err.message } }
    } }, { signal }) } catch (err) { if (!signal.aborted) console.warn(err) }
  }))
}
