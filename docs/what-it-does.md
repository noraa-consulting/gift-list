# What the gift list does

An overview for anyone testing it. The reasons behind it are in [DESIGN.md](../DESIGN.md).

## What it is
A gift list anyone can make and share with one link. No accounts, no ads, no affiliate links. The people using it are ordinary and not technical: many are on a phone, some are older, some use a keyboard or a screen reader.

## Who uses it, and how
- **The list maker** opens the site, names a list, picks a look, adds gifts, and sends one link to friends and family. They keep a second link, their own, to make changes from another device.
- **Friends and family** open the link, see what's still needed, and say "I'm getting this", with a name if they like. They can change their mind. They never sign up.
- **The surprise matters.** The list maker doesn't see who's getting what unless they choose to, or the day they gave for the event has passed.

## What matters most
1. **Easy.** Every task should be obvious without instructions, in plain everyday English. Technical words appear only on the page for nerds. When something goes wrong, the message says what happened and what to do.
2. **For everyone.** WCAG 2.2 AA in every look, at phone, tablet and desktop widths, with keyboard only, with large text, and with less motion.
3. **Hard to break.** Lists survive lost connections, a wiped server, two people choosing at once, and our site going away altogether.
4. **Private.** We can't read lists. As little as possible is stored, and nothing is sent anywhere it needn't be.

## Features and actions
**Making a list**
- M1 Name it, with an optional date and short note
- M2 Pick a look: any occasion, birthday, Christmas, wedding, anniversary (some ask for an age or number of years)
- M3 Copy the link for friends and family, or show it as a QR code to print or save
- M4 Copy your own link, email it to yourself, or print it as a QR code
- M5 See the lists you've made or opened, on the start page
- M6 Open a list by pasting its link, scanning its QR code with a camera, or from a saved file

**Changing a list (list maker)**
- C1 Add a gift: optional shop link, name, price, how many, and "something similar is fine" or "this exact one"
- C2 Pasting a shop link fills in the name when it can, and the price if the shop lets a web page ask (see shops.md; general rules for other shops). Changing a link looks again, and so does opening a gift that only has a drawing
- C3 Pictures from some shops (see shops.md); a drawing for the rest; "no picture" is possible
- C4 Change a gift, or take it off the list. Someone who had already picked it still sees it, and is told. The maker can also say they're buying it themselves. Either way, once they've said yes, they're warned if someone may have it covered, without saying who
- C5 Change the list's name, date, note or look
- C6 Choose between "Keep it a surprise" and "Show me what's bought". After the day of the event, if they gave one, it shows either way
- C7 Close the list for good, after confirming. Its contents are erased from the record
- C8 One gift can be a choice of up to six things. Someone picks which, and the whole gift is taken
- C9 Say how much each gift is wanted. The most wanted go to the top, and nice-to-haves to the bottom
- C10 Send a link that shows a colorful picture in chat apps, matching the look
- C12 Be told every day or every week how many gifts are covered, if they ask for it: never which or who, never the same day, and only "some" while there are few. Also as a notification, while the site is open

**Using a list (friends and family)**
- F1 See each gift, how many are still needed, and links to shops exactly as they were pasted
- F2 "I'm getting this": optional name, and how many when several are wanted
- F3 Change your mind
- F4 If someone else got there first, be told, and choose what to do
- F5 If a gift you picked is changed, be asked to check it
- F6 Hold a gift for 3 days if you mean to buy it but haven't yet. Others see who's holding it and until when. Then say you've got it, let it go, or do nothing and it's free again
- F7 A shopping list: everything you're holding in one place, from every list you've opened on this device, and say what you've got

**When things go wrong**
- R1 No internet: open lists you've seen, make changes, and start a new list. Changes are marked as not sent, and go by themselves later
- R2 Closing a list never waits for a connection: it says it couldn't
- R3 The server loses everything: visitors' devices put it back, in the same order
- R4 Our server can't be reached: devices pass lists to each other through public meeting points. The page says so, and nothing contacts one while our server works
- R5 A second address opens the same links
- R6 Save a list as a file, and open it anywhere
- R7 A wrong, incomplete or closed link gets a clear message
- R8 The page warns people if the record was rewritten, or a change that was signed for goes missing

**Privacy and safety**
- P1 The secret part of a link is never sent to a server
- P2 The server and strangers hold only scrambled entries
- P3 Only the list maker can change the list, and only the person who picked something can undo it
- P4 A setting to stop keeping pieces for others
- P5 Other sites can't use our server, show our page inside theirs, or reach what the browser keeps for us

**About pages**
- A1 "How it works", in plain words, linked from the foot of every page: who runs this, who can see what, and what happens if something goes wrong
- A2 The page for nerds: how and why it's built, its limits, rounded site numbers, what this device holds, and a link to the code
