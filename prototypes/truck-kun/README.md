# Truck-kun: Night Shift

A prototype for Isekai Trash Simulator: an arcade driving game where you are the truck. Neon synthwave, drawn entirely in code.

## Play

Open `index.html` in a browser. Nothing to install or build.

- **Left and right** (or A and D) steer, **up and down** change speed, **space** sounds the horn, **P** pauses, **M** mutes.
- On a phone, hold where you want the truck to go.

A run takes about two minutes. Your truck has six slots: who the passenger is, what the paperwork says happened, who they wake up as, their cheat, their companions and what happens next. Each slot gets three overhead signs, and the lane you are in picks the trope. After the first sign, one lane always keeps what you have. Then you line up with your passenger and deliver them.

## Recreating a real isekai

The signs deal random tropes from the Book Of Tropes. `stories.js` lists 25 real series and which tropes count for each slot. Match all six and the run turns out to be that series.

- A striped **déjà vu** sign fits the real story your load is closest to.
- Gold sparks and close shaves with traffic fill the **déjà vu meter**. When it is full, the next sign includes one trope from such a story.
- By pure chance, one trope per slot, a full match is about 1 in 1.1 billion. The signs and the meter make it reachable: a scripted player that chased sparks and déjà vu signs finished a real story in 9 of 60 runs.

The story lists were written from general knowledge of each series and have not been checked against the source.

## Files

| File | What it does |
| --- | --- |
| `stories.js` | The six slots and the 25 real stories. Edit this. |
| `tropes.js` | Built from `data/`. Run `node prototypes/truck-kun/build.mjs` after changing `data/` or `stories.js`. |
| `fate.js` | The rules, without any drawing. |
| `game.js`, `art.js`, `audio.js` | The game, the pictures and the sound. |

Tests: `node --test prototypes/truck-kun/test/*.test.mjs`
