# The Major Isekana

A prototype: a roguelike deckbuilder where isekai tropes are tarot cards. One of ten takes on Isekai Trash Simulator.

```
node prototypes/tarot-deckbuilder/serve.mjs                 # http://localhost:5180
node --test prototypes/tarot-deckbuilder/game.test.mjs
node prototypes/tarot-deckbuilder/simulate.mjs              # bot win rates and story odds
```

## The game

You lay seven tropes to decide a dead soul's fate: the Crossing, the Soul, the Vessel, the Gift, the Company, the Shadow and the Road. Each one also joins your deck. Between draws you fight five card trials, and the last one is against the Shadow you laid yourself.

- All 1,621 tropes are playable. A trope's woodcut sets its suit, and its rarity sets its cost and strength: clichés are free but weak.
- Every card has a second effect when it is upside down. You may turn one card over each turn.
- Tropes from the same series are tied together. Two tied cards in a row make the second happen twice.
- If all seven cards sit where a real series has them, the reading ends by naming that series.

## Real stories

`stories.txt` holds 58 series, each written as a seven-card spread with some alternatives. Draws are random, with two leanings: most come from tropes that some story uses, and some come from a story the spread still matches (20% in a reading, 34% in "Deal seven at random").

In simulation, dealing seven cards blind recreates a real story about once in 580 deals. A simple bot that follows the red thread does it in about one reading in five, and a bot that ignores it almost never does.

The spreads come from general knowledge of each series and have not been checked against the source.

## Files

| Path | What it is |
| --- | --- |
| `stories.txt` | The real stories. Edit these. |
| `js/engine.js` | The rules, with no drawing. |
| `js/suits.js` | The seven places, the suits, and which woodcut a trope gets. |
| `js/art.js` | 42 drawings and the code that carves them into woodcuts. |
| `js/main.js` | The screens. |
| `build.mjs` | Writes `data/` from the shared trope lists. |
