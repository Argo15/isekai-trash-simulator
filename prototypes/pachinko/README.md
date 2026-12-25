# Soul Pachinko

A prototype: fire souls up a pachinko board, and the pockets they land in build a new life in five pulls. If all five pulls fit a real isekai, you have recreated it.

Open `index.html` in a browser. There is nothing to install or serve.

| File | What it is |
| --- | --- |
| `recipes.txt` | The 50 real stories, written as tropes from the shared book. Edit these. |
| `build.mjs` | Checks the recipes and writes `data.js`. Run it after changing recipes or `data/tropes`. |
| `rules.js` | Dealing pockets, matching stories, payouts. |
| `physics.js` | The board and the balls. |
| `draw.js`, `game.js` | The picture, and everything that ties the page together. |
| `odds.mjs` | Plays the machine without a screen and prints how often stories happen. |

```
node prototypes/pachinko/build.mjs
node --test prototypes/pachinko/test.mjs
node prototypes/pachinko/odds.mjs
```

## How the odds work

All 1,621 tropes are on the machine: each category belongs to one of the five pulls, and storytelling tropes sit in the bonus pocket. On a blind draw a real story would come up about once in 1.6 billion lives, so most pockets are filled from the stories closest to the life so far. In simulated play that gives a real story in about 3% of lives. How to play has a switch for the honest version.

Which tropes belong to which series comes from general knowledge and has not been checked episode by episode.
