# Fold a World

A prototype for Isekai Trash Simulator: a tile-laying board game in an isometric papercraft diorama.

**Play it:** open `index.html` in a browser. Nothing to install or start.

## The game

- You always have three random trope tiles. Lay one on a square around the hero. You get 20 tiles.
- A tile is as tall as its chapter: 1 crossing, 2 hero, 3 gift, 4 company, 5 trouble, 6 ending.
- The hero steps onto level ground or one step up. Never down, never back.
- Reaching an ending turns the walk into a book. Running out of tiles puts the series on hiatus.

## How a random world becomes a real story

`recipes.txt` describes 23 real stories, each as six chapters with the tropes that tell each chapter. If one walk has a matching trope in all six chapters of the same story, that story has been rebuilt.

- **Mixed box** (default): each draw has a 60% chance of coming from three real stories picked at random for that world. The player isn't told which.
- **Loose paper**: every tile comes evenly from the whole catalogue.

Odds from `node prototypes/world-tiles/sim.mjs`, 20,000 worlds each:

| Box | Random play | A simple bot that chases a story |
| --- | --- | --- |
| Mixed | about 1 in 450 | about 1 in 3 |
| Loose | none seen | about 1 in 10,000 |

## Files

| File | What it is |
| --- | --- |
| `recipes.txt` | The real stories. Edit this, then run `node prototypes/world-tiles/build.mjs`. |
| `data.js` | Built from the shared trope lists and `recipes.txt`. |
| `engine.js` | The rules, with no drawing. |
| `models.js` | The paper models, and which trope gets which. |
| `scene.js`, `game.js` | The diorama, and everything around it. |
| `world.test.mjs` | `node --test prototypes/world-tiles/` |
| `vendor/` | three.js 0.160.1 (MIT). |

## Known limits

- The plot summaries and chapter tropes were written from general knowledge and not checked against the series.
- Tropes in "Storytelling & Memes" are left out, since they aren't something a hero can stand on.
- Many tropes share a model: there are about 90 models for 1,515 tropes.
