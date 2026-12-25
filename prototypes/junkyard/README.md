# Trope Junkyard

One of ten prototypes for Isekai Trash Simulator. Truck-kun dumps a load of discarded tropes, and you dig through the heap with a crane and bolt six of them into a story. Everything is modelled in code as clay and cardboard.

## Run it

From the repository root, with Node 20 or newer:

```
node prototypes/junkyard/start.mjs           # builds the trope list and serves http://localhost:5180
node --test prototypes/junkyard/logic.test.mjs
```

The page loads three.js and two fonts from a CDN, so it needs a connection.

## How it plays

- A story has six slots: how they leave, who arrives, their cheat, who won't leave, what's in the way, where it ends up.
- Each load holds 36 tropes: three real isekai, shredded into six parts each, and 18 random ones. You get 14 grabs. Parts on top hide the ones below.
- The bulbs on the rack show how many bolted parts belong to the same real series, without saying which series.
- "Let the crane decide" fills the empty slots by pure luck. If you run out of grabs, that happens anyway.
- Six matching parts recover the real series and put it on the shelf. Anything else becomes a new light novel with a suitably long title.

A full rack picked blind is a real series about once in 14,000 tries (averaged over 20,000 loads). Reading the bulbs and knowing the genre makes it far likelier.

## Files

| File | What it is |
| --- | --- |
| `stories.txt` | The 25 series and the tropes that count for each slot. Edit this to add more. |
| `build.mjs` | Checks `stories.txt` against the shared catalogue and writes `yard.json`. |
| `logic.js` | Loads, matching and titles. No drawing. |
| `parts.js` | Materials and the clay model for each trope. |
| `game.js` | The yard, crane, heap physics and screens. |

Which tropes stand for which series was written by Claude from general knowledge and has not been checked against the shows.
