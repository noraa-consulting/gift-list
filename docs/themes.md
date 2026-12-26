# Making a theme

A theme is a folder of pictures and one settings file. You don't need to write any code. An occasion can have as many themes as you like.

## What to draw

| Picture | What it's for | Shape |
|---|---|---|
| `header.svg` | The big picture at the top of a list | For **banner**: very wide, about 1600 by 260. The sides get cut off on phones, so keep the best part in the middle. For **side**: about 460 by 330, with a see-through background |
| `icon.svg` | The small picture people pick the theme by | Square, about 64 by 64 |
| `paper-1.svg`, `paper-2.svg` and so on | Wrapping paper for the presents. Make 2 to 8 | Square, 120 by 120, with the pattern right to the edges |
| `bow.svg` (optional) | The bow on a present | 64 by 52, with a see-through background |

SVG is best because it stays sharp. PNG, JPG and WebP work too. Keep each picture under 150 KB.

Every gift is wrapped differently. In a theme with its own papers, about half the gifts use those, each cut and turned a little differently. The site makes up the rest from `p1` to `p6`. If the theme has a `bow.svg`, only papers its ribbon stands out on are used.

Leave words out of the pictures: people who can't see them would miss those words.

## Make it

1. Copy the folder `public/themes/christmas-snow` (a banner theme) or `public/themes/birthday-balloons` (a side theme).
2. Name the copy after the occasion and the idea, such as `wedding-wildflowers`. Use small letters, numbers and hyphens. **Never change this name once the theme is published:** lists remember it.
3. Swap in your pictures.
4. Change `theme.json`, using the settings below.
5. Run `npm run themes`. It says in plain words what needs fixing, such as text that's too hard to read on its background.
6. Run `npm run previews`. It makes the picture people see when a link is sent in a chat.
7. Run `npm start` and open http://localhost:8787 to see it.

## The settings

- `name`: what people see, up to 30 letters
- `occasion`: `general`, `birthday`, `christmas`, `wedding` or `anniversary`
- `layout`: `banner` (picture across the top) or `side` (picture beside the name)
- `art`: the names of your pictures
- `style`: the colours, corners and fonts

The colours that matter most:

| Setting | Where you see it |
|---|---|
| `bg`, `ink`, `soft` | The page, its main text, and its quieter text |
| `head-bg`, `head-ink`, `head-soft` | The same three for the top of the page |
| `accent`, `on-accent` | Buttons, and the words on them |
| `accent-soft` | The background of something that's been chosen |
| `stage` | The box behind each present |
| `line`, `line-strong` | Thin lines, and the edges of boxes you type in |
| `alert`, `alert-soft` | Warnings, and the background behind them |
| `ribbon`, `band` | The ribbon's colour and width |
| `p1` to `p6` | The colours of the wrapping papers the site makes up. Pick six from your own pictures, some light and some dark |

Colours look like `#1b2260`. `stage-r` and `btn-r` set how round the corners are.

## Seasonal themes

Add both of these to offer a theme for only part of the year. The dates are month, then day, and may run past New Year:

```json
"from": "11-01",
"until": "01-06"
```

To stop offering a theme for good, add `"retired": true`. Lists that already use it keep it, so don't delete the folder.

## A new occasion

Add a line to `public/themes/occasions.json` with a short `id`, the `label` people see, and `standard`: the theme it starts with. That theme has to be available all year.
