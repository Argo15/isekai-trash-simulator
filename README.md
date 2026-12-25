# Isekai Trash Simulator

A story RPG in the 2.5D pixel style of Octopath Traveler and Bravely Default. Every story is generated from isekai tropes, and every trope you meet goes into your **Book Of Tropes**. A full three-season story takes about 70 to 90 minutes, and many stories never get that far.

This is the first version of the game. It began as the `story-rpg` prototype.

## Run it

Needs Node 20 or newer. There is nothing to install.

```
npm start    # builds the data and serves the game at http://localhost:5173
npm test     # checks the trope lists, the story scripts and the rules
```

The app for browsing the whole trope catalogue is at http://localhost:5173/book/.

## Controls

- **Move** with the arrow keys or WASD, or tap the ground. **E**, **Enter** or **Space** talks, opens and confirms.
- **M** opens the menu, **B** the Book of Tropes. The game saves by itself in the browser, at every scene.
- In battle, **Q** and **R** change how much Hype you spend, **T** turns on the auto battler, **F** changes the speed.

## How a story goes

1. You make somebody, find out what they did for a living, and choose what hits them on the way home.
2. Whoever is behind the desk offers three cheats and three kinds of story.
3. A season is four episodes. An episode is a scene or two, a town or a wild place to explore, a campfire, and a boss.
4. After episode four, the production committee votes on another season. The chance depends on the audience, and is shown after every episode. When the vote fails, the story stops there.
5. When it passes, you choose: start the next season, or leave this story on the shelf and begin a new one. Stories on the shelf can be picked up again.
6. Season three ends with a choice of endings and the credits. Either way, one thing comes along to the next story: a friend, a piece of gear, or some wisdom.

**The audience** goes up for good choices, broken shields, clean wins and whatever the viewers asked for this week. It goes down between episodes and when you die. Dying takes you back to just before the fight.

**Tropes** are met one at a time: in choices, people, monsters, dinners, gear and plot twists. Gray is common, then green, blue, purple and orange. The book is kept between stories, and filling it unlocks things: at 20 tropes you can throw a random one from the whole catalogue at any choice, at 60 you start fights with more Hype, and so on up to 400.

**Battles** are turn-based. Hitting a weak point removes a shield point, and at zero the enemy loses a turn and takes more damage. Hype adds hits or power. A Monologue defends and builds Hype. A death flag, once a battle, gives a lot of power and a lot of danger.

At the end of a season the reviewers name the real series that your story came out closest to, by shared tropes.

## Where things are

| Path | What it is |
| --- | --- |
| `game/js/content-arcs.js` | The seasons, in a small script language described at the top of the file. Edit this. |
| `game/js/content-pools.js` | Side events, townspeople, endings, reviews, viewer requests, names. Edit this. |
| `game/js/content-rules.js` | Past lives, cheats, skills, companions, monsters, bosses, gear. Edit this. |
| `game/js/story.js`, `battle-core.js` | The rules, without any drawing. |
| `game/js/pixel.js`, `monsters.js`, `textures.js`, `cast.js` | All of the pixel art, drawn by code. |
| `game/js/world.js`, `maps.js` | The 2.5D view (three.js) and the map generators. |
| `game/js/play.js`, `fight.js`, `menus.js`, `flow.js`, `ui.js`, `audio.js`, `main.js` | The game on screen, the sound and saving. |
| `game/vendor/` | three.js 0.160.1 (MIT). |
| `data/tropes/*.txt` | The tropes, one file per category. Edit these. |
| `data/works.txt` | The series a trope can point to. |
| `scripts/build-data.mjs` | Checks the lists and writes `game/data.js` and `app/data/`. |
| `app/` | The app for browsing the catalogue. |
| `prototypes/` | Ten earlier ideas for the game, kept for reference. |

## Test the balance

```
npm run sim                 # fights every season's battles and prints how close they are
npm run playtest -- 2 7     # plays 2 whole stories in a browser, from seed 7 (needs Playwright)
```

## Add a trope

Each category file starts with `# Name | id | blurb`. Subcategories are `## Name | blurb`. Every other line is one trope:

```
Truck-kun | 5 | The delivery truck that has sent more people to fantasy worlds than any god. | mushoku,uncle
```

The parts are the name, how common it is from 1 (one of a kind) to 5 (everywhere), the description, and the series it appears in. The series part can be empty. The build stops with a file and line number if something is wrong.

A trope's id is made from its name, so renaming a trope changes its id. Saved games keep the ids: a renamed trope disappears from the books of people who had found it, and `npm test` says where the story scripts still use the old id.

## Known limits

- The play times come from the self-playing test, which adds up reading, walking and battle time. Nobody has timed a person yet.
- There are 6 opening seasons, 3 middle ones and 3 final ones. Playing the same one again gives the same four episodes, with different people, places, choices and events in them.
- The frame rate has only been checked on a machine without a graphics card. If it is slow, the picture quality drops by itself. It can also be set under Settings.

## How the trope list was made

- Titles and tags of the 1,303 entries tagged "isekai" in [anime-offline-database](https://github.com/manami-project/anime-offline-database) (release 2026-27) were scanned for recurring themes. None of that data is copied here.
- Genre pages were read for conventions: Wikipedia on isekai, TV Tropes on trapped-in-another-world, villainess and slow life stories and on cheat powers, Moegirlpedia on banished-from-the-party stories, a survey of translated isekai manga in the Journal of Anime and Manga Studies, and Anime News Network's 2025 report on the genre.
- The tropes, descriptions, rarity numbers and series references were then written by Claude from that reading and general knowledge of the series. The rarity numbers are estimates, not counts, and the series references have not been checked episode by episode.
