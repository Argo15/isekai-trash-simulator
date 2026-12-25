# Gacha shrine

A 16-bit pixel art prototype. You have died, and the fox goddess on duty runs reincarnation as three capsule machines.

Open `index.html` in a browser. There is nothing to install.

## The game

1. You get 14 coins and eight bare plaques: crossing, soul, form, gift, bond, encounter, place and fate.
2. Each pull gives one trope from the shared catalogue. Hang it, or burn it for incense.
3. Plaques that belong to the same published story are tied by a red thread. The longer the thread, the more often capsules follow it. Eight incense rings the bell, which makes the next capsule follow it for certain.
4. With eight plaques hung, the life plays out in six scenes, and the goddess says whether somebody already wrote it: 4 or 5 matches is "legally distinct", 6 or more recreates the series and puts its statue on the shelf.

"Let heaven decide" fills every bare plaque at random.

## How often does it recreate a real isekai?

From `node sim.cjs 20000` style runs (exact figures move a little each time):

| Player | 6 or 7 of 8 | 8 of 8 |
| --- | --- | --- |
| Lets heaven decide everything | about 3% | about 0.1% |
| Follows the red thread well | about 34% | about 24% |

36 series can be recreated. They are listed in `data/canon.txt` and were written from general knowledge, not checked episode by episode.

## Files

| Path | What it is |
| --- | --- |
| `data/canon.txt` | Which tropes make which series. Edit this, then run `node build.mjs`. |
| `js/data.js` | Built from `canon.txt` and the shared `data/` lists. Rebuild it when the catalogue changes. |
| `js/core.js` | The rules: draws, the red thread, the verdict. |
| `js/sprites.js`, `js/stage.js` | All the art, drawn in code. |
| `js/game.js` | The page. |
| `play.test.cjs` | Plays a full life at four screen sizes. Needs Playwright. |

Progress is saved in the browser only.
