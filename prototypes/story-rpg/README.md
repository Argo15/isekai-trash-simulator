# Isekai Trash Story

A prototype for Isekai Trash Simulator: a story RPG in the 2.5D pixel style of Octopath Traveler and Bravely Default. Every story is generated from the Book Of Tropes. A full three-season story takes about 70 to 90 minutes, and many stories never get that far.

## Play

Open `index.html` in a browser. Nothing to install or build. It needs WebGL 2.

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

**Tropes** are met one at a time: in choices, people, monsters, dinners, gear and plot twists. Each new one goes in the book, which is kept between stories. Gray is common, then green, blue, purple and orange. Finding more of them unlocks things: at 20 you can throw a random trope from the whole catalogue at any choice, at 60 you start fights with more Hype, and so on up to 400.

**Battles** are turn-based. Hitting a weak point removes a shield point, and at zero the enemy loses a turn and takes more damage. Hype adds hits or power. A Monologue defends and builds Hype. A death flag, once a battle, gives a lot of power and a lot of danger.

At the end of a season the reviewers name the real series that your story came out closest to, by shared tropes.

## What is generated

There are 6 openings, 3 second seasons and 3 third seasons, mixed with 25 side events, 6 town events, 38 townspeople, 18 companions (three campfire scenes each), 28 monsters and 34 bosses. The maps, faces, names, titles, gear and the order of everything come from a random seed.

## Files

| File | What it does |
| --- | --- |
| `js/content-arcs.js` | The seasons, written in a small script language that is described at the top of the file. Edit this. |
| `js/content-pools.js` | Side events, townspeople, endings, reviews, viewer requests, names. Edit this. |
| `js/content-rules.js` | Past lives, cheats, skills, companions, monsters, bosses, gear. Edit this. |
| `js/story.js`, `js/battle-core.js` | The rules, without any drawing. |
| `js/pixel.js`, `js/monsters.js`, `js/textures.js`, `js/cast.js` | All of the pixel art, drawn by code. |
| `js/world.js`, `js/maps.js` | The 2.5D view (three.js) and the map generators. |
| `js/play.js`, `js/fight.js`, `js/menus.js`, `js/flow.js`, `js/ui.js`, `js/audio.js`, `js/main.js` | The game on screen, the music and saving. |
| `data.js` | Built from `data/`. Run `node prototypes/story-rpg/build.mjs` after changing the tropes. |
| `vendor/` | three.js 0.160.1 (MIT). |

## Test

```
node --test prototypes/story-rpg/story.test.mjs     # the scripts and the rules
node prototypes/story-rpg/sim.cjs                   # battle balance, without a browser
node prototypes/story-rpg/playtest.cjs 2 7          # plays 2 whole stories in a browser from seed 7 (needs Playwright)
```

## Known limits

- The play times come from the self-playing test, which adds up reading, walking and battle time. Nobody has timed a person yet.
- The second story you play repeats some side events. It picks the ones you have not seen first.
- A story that is played for a second time with the same opening has the same four episodes, with different people, places, choices and events in them.
- The sound is made in the browser, and only starts after the first click or key.
- The frame rate has only been checked on a machine without a graphics card. If it is slow, the picture quality drops by itself. It can also be set under Settings.
