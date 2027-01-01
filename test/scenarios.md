# Test scenarios

What to check so the gift list keeps doing what [docs/what-it-does.md](../docs/what-it-does.md) promises. These fill gaps in the existing checks and don't repeat them. Expected results come from the promises, not from the code.

`npm run test:scenarios` runs all of them. `node test/scenarios/run.mjs C1` runs one feature, and `C1-1` one scenario. The ones that fail today are in the `notYet` table in `test/scenarios/run.mjs`: they run too, and the run fails if one starts passing, so the table stays honest.

## How to read this
- **Title line:** id, feature ids, **F** (forward: it does what we advertise) or **R** (regression: it could easily break, or did), priority, and where it runs.
- **Fails today** marks a scenario the page doesn't pass yet. The number points to "Possible problems" at the end. Either fix the page or decide the promise is different before turning it into a required check.
- "The maker" is the list maker. "A friend" is someone with only the link for friends and family.

## Shared starting points
Every browser scenario uses one of these. Build each once and share it, using separate gifts so scenarios don't get in each other's way.

| Name | What it is |
|---|---|
| **Blank** | A new browser on the start page |
| **Family list** | One list, the maker's page open in one browser and a friend's in another. Gifts: Kite (1 wanted), Cups (4 wanted), Lamp (1 wanted, exact), Teapot (with a link) |
| **Second friend** | Family list plus another friend in a third browser |
| **Blocked storage** | A browser in which every use of the page's saved settings fails, set up before the page loads |

Rules for all of them:
- Answer shop pages and pictures with made-up ones, and close every public relay connection. Any other outside address fails the run (see P1-2).
- Never contact the live site. `test/nohost.mjs` shows how to swap the addresses, and the site's public key, in a throwaway copy.
- Raise the saving limit (100 a minute from one address) in the throwaway copy, as `test/accessibility.mjs` does. Otherwise the suite will trip it.
- Wait for something to appear on the page, not for a fixed time. The page checks for news every 20 seconds, but also when the browser says it's back online, so send that signal instead of waiting.
- To fit in two minutes, start one server, reuse one Chromium, and run the groups side by side.

---

## Making a list

**M1-1** · M1, F1 · F · must · several browsers
- Start: Blank.
- Steps: Fill in a name, date and note. Choose "Make my list". Open the friends link in another browser.
- Expect: The maker lands on their list, ready to add a gift. The friend sees the same name, date and note, and "Nothing on this list yet".

**M1-2** · M1 · R · should · one browser
- Start: Blank.
- Steps: Try to make a list with no name, then with only spaces.
- Expect: No list is made. The person is told to give it a name. The date and note they typed are still there.

**M2-1** · M2, C5 · F · should · one browser
- Start: Blank.
- Steps: Choose each look in turn. Make a birthday list with an age.
- Expect: Only birthday and anniversary ask for a number. The friends page shows the chosen look and number.

**M2-2** · M2 · R · must · one browser
- Start: Blank, with a name typed.
- Steps: Pick birthday, type 500 as the age, switch to "any occasion", then choose "Make my list".
- Expect: The list is made, because the age no longer matters. The button must never do nothing without saying why.

**M3-1** · M3, P3 · F · must · several browsers
- Start: Family list, with copying allowed.
- Steps: Choose "Copy link for friends and family". Open what was copied in a new browser.
- Expect: "Link copied" is shown. The list opens with no way to add, change, remove or close anything. The copied text is the friends link, never the maker's own.

**M3-2** · M3, M4 · R · must · one browser
- Start: Family list, with copying refused by the browser.
- Steps: Try both copy buttons. Reload.
- Expect: The page says it couldn't copy, and the link it says to press and hold is really there to press. The reminder to keep your own link safe is still open after the reload.

**M4-1** · M4, C1, P1 · F · must · several browsers
- Start: Family list.
- Steps: Copy the maker's own link and open it in a new browser. Add a gift there.
- Expect: It opens ready to edit. The address bar changes to the friends link. The gift appears on the first device too. After a reload, the second device can still edit.

**M4-3** · M3, M4, P1 · F · must · one browser
- Start: The maker's page, with the browser's own printing replaced by a counter.
- Steps: Show the QR code for friends and family, print a full page, and save both pictures: the one in the list's look and the plain one. Do the same with the maker's own link. Then print the page with nothing open.
- Expect: Each code holds exactly the link it's named for, and the printed address is the same. Only its page prints, never the list. The plain picture is only black and white. The own link's page has the second address too, and says not to share it. Nothing is sent anywhere.

**M4-2** · M4 · F · should · one browser
- Start: Family list.
- Steps: Read where "Email it to myself" leads, without opening a mail program.
- Expect: A message with a clear subject, a warning not to forward it, the own link, and the same link at the second address. Both links open the list for editing.

**M5-1** · M5 · F · should · one browser
- Start: Blank. Make two lists, and open a friend's list.
- Steps: Go to the start page. Open each list from there.
- Expect: Newest first, each marked "You made this" or "Shared with you", and each opens the right list. A list renamed elsewhere shows its new name after it's opened.

**M6-1** · M6, R7 · F · must · one browser
- Start: Blank, on the start page.
- Steps: Under "Already have a list?", paste in turn: a friends link with spaces around it, an own link, a link at the second address, a cut-off link, and plain words.
- Expect: The first three open the right page here. The last two say the link doesn't open a gift list and part may be missing, and what was pasted stays in the box.

**M6-2** · M6, P1 · F · must · several browsers
- Start: Blank, on the start page, with a pretend camera.
- Steps: Choose "Scan a QR code" and cancel. Scan again: first a code for another site, then a friends link. On another device, scan an own link. Try without permission, and without a camera.
- Expect: The camera goes off as soon as the box closes. The other site's code is refused and goes nowhere. The friends link opens the list, and the own link opens it ready to edit. Without permission or a camera, the page says so in plain words and to paste the link instead. No picture is sent anywhere.

## Changing a list

**C1-1** · C1, F1 · F · must · several browsers
- Start: Family list.
- Steps: Add a gift with a link, name, price, "3" wanted and "this exact one". Add another with only a name.
- Expect: Both show at once for the maker, and for the friend at their next check. The friend sees the price with "each", 3 wanted, and the right choice for each. The form is empty and ready again.

**C1-2** · C1, P3 · R · must · one browser
- Start: Family list.
- Steps: Try a blank name, and 0, 100 and 1.5 wanted. Then add a gift named `<b>Hat</b> & "gloves"` with the link `javascript:alert(1)`.
- Expect: The first four are refused with a reason and nothing typed is lost. The last shows its name exactly as typed, runs nothing, and isn't a link anyone can click.

**C1-3** · C1 · R · should · one browser
- Start: Family list, with saving held up.
- Steps: Add a gift. While it's still saving, type the next one and add that too. Do it once more, but only type.
- Expect: Nothing typed is lost, and each gift is added once.

**C2-1** · C2 · F · must · one browser
- Start: Family list.
- Steps: Paste a Target link. Clear the form, type a name, then paste a link. Paste a link with no words in it. Paste "Look at this! https://…" as shopping apps send it.
- Expect: The name is filled in, and the page says so. A name the person typed is never replaced. With no words, the page asks them to type one. Only the link is kept from the shared text.

**C2-2** · C2, C3 · R · should · one browser
- Start: Family list, with a made-up Darn Tough that answers after a second.
- Steps: Paste a Darn Tough link and save straight away. Next, paste one and swap it for a different link before the shop answers. Next, have the shop fail.
- Expect: The first gift gets its picture and price, and the price shows in the form unless one was typed. The late answer never lands on the wrong gift. A shop that fails still lets the gift be saved.

**C2-3** · C2, C3 · F · should · several browsers
- Start: Family list, with a made-up Darn Tough that has no pictures yet.
- Steps: Add its socks with a typed name and price. The shop gets pictures. Open the gift to change it, and save. Open it again, and change its link. Add a second choice while the shop has no picture for it, save, and open the gift once the shop does. Change that choice's link.
- Expect: A gift or choice with only a drawing is looked up again when it's opened, and any changed link always is. One that has its picture isn't. Typed names and prices stay, and the page says what the shop's price is today.

**C3-1** · C3 · F · should · several browsers
- Start: Family list, with made-up pictures.
- Steps: Add an Amazon gift with its picture, one with "Show this picture" unticked, and two whose pictures fail or are a single dot. Paste a Best Buy link that has no product number.
- Expect: The friend sees a picture for the first and a drawing for the rest, never a broken picture. The Best Buy form explains why there's no picture.

**C4-1** · C4 · F · must · several browsers
- Start: Family list, with Kite picked by the friend.
- Steps: The maker changes Kite's price and link.
- Expect: It stays in the same place in the list. The friend still has it, and sees the new details. It isn't listed twice.

**C4-2** · C4 · F · must · several browsers
- Start: Second friend, with Lamp picked by the first friend.
- Steps: The maker chooses "Take off the list" and cancels, then does it again and confirms.
- Expect: Cancel changes nothing. After confirming, it's gone for the maker and second friend. The first friend is told it was taken off and to check before buying. "OK, I won't get it" clears it.

**C4-3** · C4 · R · should · several browsers
- Start: Second friend, with 2 Cups picked by the first friend and 2 by the second.
- Steps: The maker lowers Cups from 4 to 3.
- Expect: The earlier friend keeps both. The later one is told how many were still needed, and is asked what they want to do.

**C4-4** · C4 · R · could · one browser
- Start: Family list.
- Steps: Choose "Change" on a gift. While the form is open, take that gift off the list. Then choose "Save changes".
- Expect: The form goes back to "Add a gift", or says the gift is gone. The gift never quietly returns.

**C4-5** · C4 · R · should · several browsers
- Start: Family list, open to its maker on two devices, both with "Change this gift" open for Lamp.
- Steps: Change its price on one, then its name on the other.
- Expect: Both changes are kept.

**C4-6** · C4 · R · must · several browsers
- Start: Family list, with "Change this gift" open for Lamp.
- Steps: Another device of the maker changes its price, and this page hasn't heard yet. Change its name here. Then change a gift that the other device has just taken off.
- Expect: The new price and the new name are both kept. The gift that was taken off stays off.

**C4-7** · C4 · F · must · several browsers
- Start: Family list, with Kite picked by the friend as "Lena".
- Steps: Take off Kite and a gift nobody picked, cancelling at each question, then confirm. Do the same with "I'm buying this myself", and with a gift on hold.
- Expect: The first question is the same for both gifts. Only after yes does it warn that someone may have it covered, without saying who. The maker can still keep it. A gift nobody picked comes off at once.

**C11-1** · C11 · F · should · one browser
- Start: A list with four gifts, one without a price, open to its maker and a friend.
- Steps: As the friend, sort by price, then by name. Give a lowest and highest price. Press "I’m not sure what to get". Then give a range with nothing in it. As the maker, sort and give a highest price.
- Expect: The order changes. Only gifts in the range show, and it says how many are hidden. One is suggested but not picked. An empty range says so. The maker can sort and filter too, and has no random button.

**C11-2** · C11 · F · should · several browsers
- Start: A list with prices, quantities and one really wanted gift, open to its maker and a friend.
- Steps: Each chooses every order in "Sort by" in turn, then goes back to "Most wanted first".
- Expect: Every order shows the gifts as it says. A gift without a price is last whenever price decides.

**C11-3** · C11 · R · should · several browsers
- Start: A list with two gifts, open to its maker and a friend.
- Steps: The friend picks the dearer one, then gives a highest price below it. They then pick the other one from the random pop-up. The maker sets a highest price and adds a dearer gift.
- Expect: The picked gift stays in view. The random pop-up never offers what they picked, and says when nothing is left. The maker sees the gift they just added.

**C11-4** · C11 · F · should · one browser
- Start: A list with two gifts, open to a friend.
- Steps: Press "I’m not sure what to get", then "Show me another", then the Escape key.
- Expect: One gift shows in a pop-up box, then the other, without closing it. Closing picks nothing.

**C5-1** · C5 · F · should · several browsers
- Start: Family list.
- Steps: Change the name, date, note and look.
- Expect: The maker sees "Saved." The friend sees all four changes without reopening the link, and the page's title in the browser tab changes too. Gifts and picks are untouched.

**C5-2** · C5 · R · should · several browsers
- Start: Family list, with the maker on two devices.
- Steps: On the phone, set a date. Then on the laptop, whose page was already open, change only the note.
- Expect: The list has both the new date and the new note, or the laptop is told something changed first. The date is never lost silently.

**C5-3** · C5 · R · should · one browser
- Start: Family list, with the maker on two devices.
- Steps: Start typing a new name. Meanwhile, set another date on the other device. Then choose "Cancel", and open the form again.
- Expect: The new date shows in the form, and what's half typed stays. "Cancel" forgets it, and the list doesn't change.

**C6-1** · C6 · F · must · several browsers
- Start: Family list. The friend picks Kite as "Lena" and 1 of the Cups.
- Steps: On the maker's page, read everything on screen and in the page itself, including labels only a screen reader reads. Under "Surprises", choose "Show me what's bought" and cancel, then do it and confirm. Reload. Choose "Keep it a surprise". Reload.
- Expect: Before it's confirmed, nothing shows Lena, or that anything has been picked. Then both picks show, also after a reload. Kept a surprise again, nothing shows.

**C6-2** · C6 · F · must · several browsers
- Start: Family list. The friend picks Kite as "Lena". The maker keeps it a surprise and gives a day three days from now.
- Steps: Change the date people read. Move the maker's clock to that day, then to the day after.
- Expect: They're reminded to change the day too. Nothing shows on the day itself. The day after, Lena's pick shows.

**C12-1** · C12 · F · must · several browsers
- Start: Family list, with notifications allowed.
- Steps: Ask for a note every day, as a notification too. Gifts are picked. Move the maker's clock to the next mornings, on the list and elsewhere on the site.
- Expect: Nothing is said the same day, or before 9 the next morning. Then "some", and a number from three. It never changes during the day, never names a gift or a person, and never says everything is covered. The notification comes only when the list isn't in view.

**C7-1** · C7, R7, M5 · F · must · several browsers
- Start: A spare list, open in two of the maker's tabs and in a friend's browser. The friend has picked something.
- Steps: Choose "Close this list" and cancel. Do it again and confirm. Check the friend's page and the other tab, and open both links again.
- Expect: Cancel changes nothing. After confirming, every page and link says "This list has been closed", and it's gone from "Your lists on this device". It never comes back.

**C8-1** · C8, F3 · F · must · several browsers
- Start: A list open for the maker and two friends.
- Steps: Add a gift that is one of three things. A friend tries to pick it without saying which, then picks the second. The maker takes out the third choice, then the second. The friend changes their mind.
- Expect: "How many" goes away. Everyone sees all the choices. Once one is picked, the whole gift is taken. Only the friend whose choice is gone is told. Changing their mind frees the gift.

**C9-1** · C9, F1 · F · must · several browsers
- Start: Three gifts, one picked by the friend.
- Steps: The maker marks the last gift as really wanted and the first as nice to have, then adds another.
- Expect: Most wanted is at the top and nice to have at the bottom, for everyone, and the page says so in words. Whoever picked one still has it and isn't told to check it. The next gift starts out ordinary.

**C10-1** · C10, F1 · F · should · several browsers
- Start: A list with an ordinary look, open in two browsers.
- Steps: The maker changes it to a Christmas look.
- Expect: The address follows the look, and tells chat apps only that. The list opens there, and the link sent earlier still works.

## Using a list

**F1-1** · F1 · F · must · one browser
- Start: Family list, where Teapot's link has tracking pieces, a `#` part and accented letters.
- Steps: Read where the gift's link leads, as a friend.
- Expect: Exactly what was pasted, with nothing added or taken away. It opens in a new tab, and doesn't tell the shop which page it came from.

**F2-1** · F2 · F · must · several browsers
- Start: Second friend.
- Steps: One friend opens Kite and leaves with Cancel, then with Escape. Then they pick it as "Lena", and pick Lamp with the name cleared.
- Expect: Leaving picks nothing. Lena sees "You're getting this". The other friend sees "Lena is getting this" and can't pick it. Her name is already filled in for Lamp, which shows "Someone is getting this".

**F2-2** · F1, F2 · F · must · several browsers
- Start: Second friend.
- Steps: One friend picks 3 of the 4 Cups. The other opens Cups.
- Expect: "1 of 4 still needed" for both. The count can't go below 1 or above what's left. Once the last is picked, nobody else is offered it, and the number of gifts still needed at the top drops by one.

**F3-1** · F3 · F · must · several browsers
- Start: Second friend, with Kite picked by the first.
- Steps: Reload, then choose "I'm not getting this". The second friend picks it. The first looks again.
- Expect: It becomes free for the second friend. The first sees it's taken, and isn't told off for changing their mind.

**F4-1** · F4 · F · must · several browsers
- Start: Second friend. Both open "I'm getting this" for Lamp before either confirms.
- Steps: Both confirm. The later one chooses "Yes, I still am" and reloads. Repeat with another gift and "No, I'm not".
- Expect: Exactly one person has it. The other is told someone got there first and is asked what they want to do. "Yes" isn't asked again after a reload. "No" drops their pick.

**F4-2** · F4, F2 · R · should · several browsers
- Start: Second friend, both with Cups open.
- Steps: One picks 2. The other then confirms 3.
- Expect: Every message says 2 were still needed and they asked for 3. None says they got nothing.

**F5-1** · F5, C4 · F · must · several browsers
- Start: Family list, with Kite picked by the friend.
- Steps: The maker changes it to "Bicycle" at a very different price. The friend comes back later.
- Expect: The friend is told the gift they picked has changed, and is asked to check it. Once they have, they aren't asked again.

**F6-1** · F6, F2 · F · must · several browsers
- Start: Second friend, and the maker's page.
- Steps: One friend holds Kite as "Lena", then says she's got it. She holds 2 of the Cups, then stops holding them.
- Expect: Lena sees until when. The other friend sees who's holding Kite and until when, and can't pick it, but it still counts as needed. Once she's got it, it's picked. The Cups she held can't be taken by others until she lets go. With "Show who's getting what" off, the maker's page never changes.

**F6-2** · F6 · F · must · several browsers
- Start: Second friend, with a hold on Kite that's about to end.
- Steps: Wait until it ends, without doing anything.
- Expect: The other friend can pick it, without reloading. The first is told their hold has ended. Once the other friend picks it, neither is told it's free.

**F6-3** · F6, F4, C4 · R · must · several browsers
- Start: Two friends hold Lamp at the same moment. Another friend, on a page from before holds, picks a gift that's on hold. The maker takes off a gift that's on hold.
- Steps: Everyone looks again.
- Expect: One hold counts, and the other friend is told someone got there first. Whoever is getting a gift comes before whoever holds it, and the holder is told not to buy it. The holder of the gift that's gone is told too.

**F7-1** · F7, F6 · F · must · several browsers
- Start: One friend has opened two lists, and holds a gift on each. They also have a list of their own.
- Steps: Open "Your shopping list" from the start page. Say one has been got, by mistake, and undo it. Say the other has been got. Someone else picks a gift this friend holds.
- Expect: Both gifts show under the name of their own list, and nothing else does. What's marked shows as picked to everyone on that list, and stays in view so a slip can be undone. The friend is told not to buy the one someone else got.

## When things go wrong

**R1-1** · R1 · R · should · one browser
- Start: Family list, where the server says there have been too many saves.
- Steps: Pick a gift while online.
- Expect: The message says too many changes were made at once, and that it will go later. It never tells someone who's online to get online. It's sent once saves are allowed again.

**R4-1** · R4 · R · should · one browser
- Start: Family list, already open, with relay connections counted and closed.
- Steps: Have one check for news fail, and the next one work.
- Expect: No relay is contacted.

**R4-2** · R1, R4 · F · must · one browser
- Start: A browser that has the site but has never opened this list, with no connection.
- Steps: Open the friends link. Turn the connection on and choose "Try again".
- Expect: First, "Can't open the list right now", with what to do. It never says the link is wrong. Then the list opens.

**R5-1** · R5, C1 · F · should · several browsers
- Start: The second address, with our server working.
- Steps: Open an own link there and add a gift. Open the list at the main address.
- Expect: It can be edited at the second address, and the gift shows at both. The email and copy buttons give links that work.

**R6-1** · R6, P3 · F · should · one browser
- Start: Family list with an emoji and a Hebrew letter in its name.
- Steps: The maker saves a copy as a file. Look inside it, then open it in a new browser.
- Expect: The file has a sensible name ending in `.giftlist`. It never holds the own link, or readable gifts or names. It opens as a friend would see it.

**R7-1** · R7, A1 · F · must · one browser
- Start: Blank.
- Steps: Open, one after another: a link with its end cut off, one with a letter changed at the start, one with a letter changed near the end, and one to a list that never existed.
- Expect: Each gets a plain message that says to ask for the link again, a way to make a list, and the foot of the page. None shows a blank page, or stays on "Opening the list…".

**R8-1** · R8 · F · must · one browser
- Start: Family list with a pick that the server signed for.
- Steps: Alter the server's answer on its way to the browser, so that pick is missing. Separately, change the order of sealed entries.
- Expect: Both times, the page says something doesn't add up and to check before buying. An untouched list never shows it.

## Privacy

**P1-1** · P1, P2 · F · must · several browsers
- Start: Record everything both browsers send, through a whole visit: make a list, add a gift, open both links, pick, save a file, close.
- Steps: Search all of it: addresses, headers, contents and room messages.
- Expect: Neither link's secret part, and no title, gift, price, shop link or name. As a check on the search itself, the list's public id is found.

**P1-2** · P1, P5, A1 · R · must · one browser
- Start: Runs alongside every browser scenario.
- Steps: Note every outside address the page tries to reach.
- Expect: Only the shop addresses we name, and only for gifts from those shops. Never a relay while our server works.

## About pages

**A1-1** · A1, R7 · F · should · one browser
- Start: Reuse pages already open: start, maker, friend, closed list, wrong link, and nerds.
- Steps: Look at the foot of each. Read the words on all but the nerds page, including messages, labels and dialogs.
- Expect: Each says we can't read lists, links to "Who can see what" and "How it works", and has the switch for keeping pieces with what it means. The nerds page links to "How it works". No technical words appear outside it, such as server, sync, cache, admin, relay, key or error codes, and no "undefined", "null" or "NaN".

## Ease of use

**U-1** · F1, F2, F3 · R · must · one browser
- Start: Family list, friend's page. No mouse at all.
- Steps: Reach Cups, open it, choose 2, type a name, confirm, then change your mind.
- Expect: It can all be done with Tab, Enter, Space and Escape. You can always see where you are. The dialog keeps the keyboard inside it until it closes.

**U-2** · M1, M2, C1, C4, C6, C7 · R · must · one browser
- Start: Blank. No mouse at all.
- Steps: Make a list, choose a look, add a gift, change it, show who's getting what, and open the "Close this list" question.
- Expect: It can all be done, in an order that makes sense. In the "Close" question, pressing Enter straight away cancels.

**U-3** · M1, C1, C4, F2, F3, F4 · R · must · one browser
- Start: Family list.
- Steps: After each of these, note where the keyboard is: pick, change your mind, "Yes, I still am", add a gift, save a changed gift, take a gift off, make a list, open a list, and a check for news.
- Expect: Always on something sensible nearby, or the page's heading. Never lost at the top of the page. A check for news doesn't move it.

**U-4** · C4, C5, F2 · R · must · one browser
- Start: Family list, keyboard only.
- Steps: Choose "Change" then "Cancel". Save a change to the name, date or look. Press "One more" until it reaches the most allowed.
- Expect: As in U-3. After "One more" stops, the keyboard is still inside the dialog.

**U-5** · F1, F2, C1 · R · must · phone-sized browser
- Start: Family list at 320 and 375 wide, plus a gift whose name is 200 letters with no spaces.
- Steps: Pick a gift and change your mind. Add a gift as the maker.
- Expect: Nothing scrolls sideways or is cut off. Every button can be tapped, including in the dialog with a short screen. No message covers the button needed next.

**U-6** · F1, F2, C1 · R · should · phone-sized browser
- Start: Family list, friend's and maker's pages.
- Steps: Zoom to 200%. Separately, set the browser's own text size to twice normal.
- Expect: Text really gets bigger both ways. Nothing overlaps, is cut off or can't be reached.

**U-7** · M2 · R · should · one browser
- Start: Birthday and Christmas friends pages, with "less motion" chosen, then without.
- Steps: List what's moving, at once and after 5 seconds.
- Expect: With less motion, nothing moves. Without it, all movement stops within 5 seconds.

**U-8** · M1, C1, F1, F2, R6 · R · should · several browsers
- Start: A list named in Arabic and emoji. Gifts named with a family emoji, Hebrew with an English brand and a number, and accents. A friend called "דנה".
- Steps: Open as maker and friend, pick, reload, and find it on the start page.
- Expect: Every name appears exactly as typed, in the right order. English around it still reads properly, and no emoji is split in two.

**U-9** · F1, C1 · R · should · server and one browser
- Start: A list with 200 gifts, saved in batches. Separately, a server that says the list is full.
- Steps: Open the big one as a friend and pick the last gift. Try to add to the full one.
- Expect: The big one opens within a few seconds, and picking doesn't jump the page. The full one says "This list is full", and what was typed stays in the form.

## Staying in one piece

**W-1** · M1, C1, F2, C7 · R · must · one browser
- Start: Blank, with a slightly slow server.
- Steps: Double-click "Make my list", "Add to list", "I'll get it" and "I'm not getting this".
- Expect: One list, one gift, one pick, and one change of mind. No error is shown.

**W-2** · F2, F3 · R · must · one browser
- Start: Family list, with saves taking a second and a half.
- Steps: Pick Kite, then pick Lamp straight away while Kite is still saving.
- Expect: Both are picked, or the page clearly says the second wasn't. It never says "Saved" and drops one.

**W-3** · M1, C1, F2 · R · must · one browser
- Start: Family list, with the server slow to answer.
- Steps: Add a gift and reload before it answers. Do the same with a pick.
- Expect: After the reload, each is either there once or marked as not sent, and then goes by itself. Nothing is lost or doubled.

**W-4** · M1, M5, C7, A2 · R · must · one browser
- Start: Blank.
- Steps: Make a list, open the nerds page, then go back twice and forward twice. Go back with a dialog open. Close the list, then go back.
- Expect: Each step shows the right page and tab title. The list isn't made twice. No dialog is left behind. Going back to the closed list says it's closed.

**W-5** · C1, F2, R1 · R · should · one browser
- Start: The maker's list in two tabs of one browser, with the connection off.
- Steps: Add a different gift in each tab. Turn the connection on.
- Expect: Both gifts arrive, once each. Both tabs end up showing the same list, with nothing marked as not sent.

**W-6** · F1, F2, C1 · R · must · several browsers
- Start: Second friend. One has "I'm getting this" open with a name half typed. The maker has a gift half typed.
- Steps: The other friend picks something, and both pages check for news.
- Expect: Neither person loses what they typed, or their place. The new pick shows on the friend's page behind the dialog.

**W-7** · C4, C5, F2, F3 · R · should · server
- Start: One list and two devices, one with its clock a day ahead and one a day behind.
- Steps: Each changes the same gift in turn, having seen the other's change. A friend whose clock is wrong picks a gift, then changes their mind.
- Expect: The last change made is the one that counts. While our server works, a wrong clock never lets someone jump the queue.

**W-8** · C1, F2, R1 · R · must · one browser
- Start: Family list, where the server saves a change but its answer is lost.
- Steps: Pick Kite, then let the next check for news through.
- Expect: Picked once. "Not sent yet" goes away by itself. The person is never told someone else beat them to it.

**W-9** · M1, M4, M5 · F · must · one browser
- Start: Blocked storage.
- Steps: Make a list.
- Expect: Either the maker can edit it and is told to save their own link now, because this browser won't remember it, or they're told why a list can't be made here. They never end up with a list nobody can ever change.

**W-10** · F2, F3 · R · should · one browser
- Start: Blocked storage, with the friends link open.
- Steps: Pick a gift, then reload.
- Expect: Either they can still change their mind, or they were warned before picking that this browser won't remember it.

**W-11** · C1, F2, R1 · R · should · one browser
- Start: Family list, in a browser whose storage has just filled up.
- Steps: Pick a gift while online. Turn the connection off and try another.
- Expect: The first is saved. The second says plainly that it wasn't. Nothing claims to be kept on the device when it isn't.

**W-12** · F2, R1 · R · should · one browser
- Start: Family list, where the server refuses the first pick and takes the second.
- Steps: Pick two gifts, one right after the other.
- Expect: The second is saved, and the page still says the first wasn't.

**W-13** · C1, R1 · R · must · one browser
- Start: Family list, with a gift added while our site couldn't be reached.
- Steps: Go to the start page. The connection comes back while the page is still busy with a try that then fails.
- Expect: The gift is sent without doing anything else, and the start page stops saying it isn't.

---

## Coverage
"Existing" names the file in `test/`. a11y means `accessibility.mjs`, which checks how screens look and read, not whether they work.

| Feature | Existing checks | New scenarios |
|---|---|---|
| M1 | browser, lookalike (name only) | M1-1, M1-2, U-2, U-3, U-8, W-1, W-3, W-4, W-9 |
| M2 | a11y (every look) | M2-1, M2-2, U-2, U-7 |
| M3 | replay (the link itself), qr | M3-1, M3-2, M4-3 |
| M4 | replay (the link itself), qr | M3-2, M4-1, M4-2, M4-3, W-9 |
| M5 | browser (unsent mark only) | M5-1, C7-1, W-4, W-9 |
| M6 | nohost (saved file) | M6-1, M6-2 |
| C1 | browser (name only), server | C1-1, C1-2, M4-1, R5-1, U-2, U-3, U-5, U-6, U-8, U-9, W-1, W-3, W-5, W-6, W-8, W-11 |
| C2 | linkname (the rules, not the form) | C2-1, C2-2, C2-3 |
| C3 | linkname (the rules, not the page) | C2-2, C2-3, C3-1 |
| C4 | server, replay, a11y (how it looks) | C4-1, C4-2, C4-3, C4-4, C4-7, F5-1, U-2, U-3, U-4, W-7 |
| C5 | server (two devices) | C5-1, C5-2, C5-3, M2-1, U-4, W-7 |
| C6 | a11y (switched on, looks only) | C6-1, C6-2, U-2 |
| C7 | server, browser (offline only) | C7-1, U-2, W-1, W-4 |
| C8 | replay, agent, a11y (how it looks) | C8-1 |
| C9 | replay, agent, a11y (how it looks) | C9-1 |
| C10 | found (the pages and pictures) | C10-1 |
| C12 | covered (the rules), a11y (how it looks) | C12-1 |
| F1 | server, browser, replay | F1-1, F2-2, M1-1, C1-1, U-1, U-5, U-6, U-8, U-9, W-6 |
| F2 | browser, server, replay | F2-1, F2-2, F4-2, U-1, U-3 to U-6, U-8, W-1 to W-3, W-5 to W-8, W-10, W-11 |
| F3 | server, replay | F3-1, U-1, U-3, W-2, W-7, W-10 |
| F4 | server, replay, browser (picked offline) | F4-1, F4-2, U-3 |
| F5 | none | F5-1 |
| F6 | replay, agent, a11y (how it looks) | F6-1, F6-2, F6-3 |
| F7 | a11y (how it looks) | F7-1 |
| R1 | browser, server | R1-1, R4-2, W-5, W-8, W-11 |
| R2 | browser, server | none needed |
| R3 | browser, server | none needed |
| R4 | nohost | R4-1, R4-2 |
| R5 | nohost (friends link), setup | R5-1 |
| R6 | nohost | R6-1, U-8 |
| R7 | replay, a11y (one screen), browser (missing list) | R7-1, M6-1, C7-1, A1-1 |
| R8 | server, lookalike (not the page's warning) | R8-1 |
| P1 | server (its files) | P1-1, P1-2, M4-1 |
| P2 | server, replay, lookalike | P1-1 |
| P3 | server, replay | M3-1, C1-2, R6-1 |
| P4 | browser, server | none needed |
| P5 | lookalike, setup | P1-2 |
| A1 | a11y (looks only) | A1-1, P1-2, R7-1 |
| A2 | browser, server, a11y | W-4 |

## Not worth automating
- **A real screen reader.** Tools check labels, not whether the page makes sense when heard. Have a person do it with NVDA and VoiceOver before claiming the site is accessible.
- **Real phones, and Safari or Firefox.** A phone-sized Chromium isn't a phone: on-screen keyboards, sharing links and pasting all differ. Try each release by hand on one iPhone and one Android.
- **Whether real shops still work.** We mustn't contact them on every change, and their pages can change any day. Check by hand now and then.
- **The live site, real public relays, and publishing.** These belong after publishing. `node test/nohost.mjs --public` tries the relays by hand.
- **Whether the words are easy to understand.** A word list (A1-1) catches jargon, not confusion. Watch a few people use it.
- **Whether the mail program opens.** That's up to each person's device. M4-2 checks what we hand it.
- **How the drawings look, pixel by pixel.** These checks break with every harmless change. The accessibility check covers contrast and overlap.
- **Real private windows.** Chromium's test browsers already behave like one. W-9 to W-11 cover what goes wrong in the stricter ones.
- **A year of visits, or thousands of people at once.** `experiments/shared-record/simulate.mjs` covers the first. The second would need the live site.

## Possible problems
None known. The 15 found on 25 December 2026 were fixed the same day, and each has a scenario that fails if it comes back, except for the small wording points. When a new one turns up, describe it here and add it to the `notYet` table.
