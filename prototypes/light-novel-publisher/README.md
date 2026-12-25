# Slush Pile

A prototype for Isekai Trash Simulator. You edited light novels until the unread ones fell on you. You wake up at the same desk in a world where nobody has written an isekai yet, running a small publisher with the rent due.

## Run it

```
node build.mjs --serve     # http://localhost:5174
node --test test/*.test.mjs
```

Needs Node 20 or newer. There is nothing to install. The fonts come from Google Fonts, with fallbacks offline.

## How it plays

1. **Pitches.** Each month three authors bring a series made of five random tropes: how they get there, who they are, what they can do, who they meet and what the book is about. Sign one. Clip a line from any pitch to use in a later book.
2. **The red pen.** Strike a line and the author offers three others. You get three rewrites a book.
3. **Title and print run.** Spin the title or write your own, then decide how many copies to risk.
4. **Release day.** Sales pay for the next month. Year one ends with a verdict, and you can keep going.

## Recreating a real isekai

`recipes.txt` lists 54 real series. Each has at least one trope for every one of the five lines. If all five lines of a published book belong to the same series, you remember the original and it goes on the memory shelf.

- All 1,621 tropes from `data/tropes/` can turn up, more often the more common they are.
- Mimi pulls blind, so any series can come out of her with no help. The game shows the real odds, which are about one in 90 million for any of the 54.
- The other authors sometimes "echo": a line is drawn from a series that an earlier line belongs to. That makes an untouched match possible (about 1 in 90 pitches from Ex-salaryman Kei) and a match by editing realistic.
- When two or more lines fit, déjà vu shows. From three lines up, letters of the title and hints come back.

In 600 simulated years, a player who picks the best forecast each time remembered about two series a year and never went broke. One who chose at random went broke in about one year in eight.

## Files

| Path | What it is |
| --- | --- |
| `recipes.txt` | The real series and the extra tropes that count for them. |
| `build.mjs` | Joins the shared catalogue with the recipes into `data/game.json`. |
| `js/game.js` | The rules, with no page code. |
| `js/titles.js` | Title phrases for every subcategory. |
| `js/art.js` | Every picture, drawn as SVG. |
| `js/main.js`, `style.css` | The page. |

The match lists and series descriptions were written by Claude from general knowledge and have not been checked against the books.
