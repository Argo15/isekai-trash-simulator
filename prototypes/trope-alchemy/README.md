# Worldbrew Cottage

A prototype: a cosy alchemy game in a watercolour storybook style. You gather random tropes, grind and brew them, and each brew becomes an illustrated world. The right six ingredients retell a real isekai.

## Run it

Needs Node 20 or newer. Run these from the repository root.

```
node prototypes/trope-alchemy/build.mjs --serve    # http://localhost:5180
node --test prototypes/trope-alchemy/alchemy.test.mjs
```

## How it plays

- A brew takes six ingredients: Crossing, Hero, Gift, Company, Land and Turn. All 1,621 tropes in the Book Of Tropes are one of these.
- The wind fills any empty tag at random, so brewing with nothing hung up is a fully random pull.
- Pieces of a real story are pressed into the almanac and can be reused for free.
- In the mortar, the first ingredient sets the kind and the second passes on its story half the time.
- Each day has three gathering trips and three grinds. Brewing ends the day. Nothing can be lost.

A fully random brew retells one of the 38 real stories about once in 980 million tries. A simulated player who follows the almanac finds the first one after about 6 days.

## Where things are

| Path | What it is |
| --- | --- |
| `recipes.txt` | The 38 real stories and the tropes that count for each. Edit this. |
| `build.mjs` | Checks the recipes and writes `site/data.json`. |
| `site/logic.js` | The rules, with no drawing in them. |
| `site/paint.js`, `motifs.js`, `scenes.js` | The watercolour engine and everything it paints. There are no image files. |
| `site/game.js` | The page. |

The recipes were written from general knowledge of each series and have not been checked episode by episode.
