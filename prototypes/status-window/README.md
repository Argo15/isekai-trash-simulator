# Status Window

A prototype of Isekai Trash Simulator: a text RPG that plays itself, seen only through the hero's status window. Glowing one-colour terminal, moving ASCII art.

```
node prototypes/status-window/serve.mjs       # play at http://localhost:5180
node --test prototypes/status-window/test.mjs # tests
```

Run both from the top of the repository. Nothing to install.

## How it plays

- A life has ten chapters: arrival, former self, new vessel, unique skill, location, party, occupation, turning point, nemesis, ending. Each level up rolls one trope for the next chapter from the Book Of Tropes.
- The trope changes the hero: their body and picture, their stats, where they live, who is with them, and which things can happen to them next.
- You can watch, or refuse a trope up to three times per life.
- Losing fights uses up plot armour. When it is gone, the series is cancelled.

## How a life becomes a real isekai

`js/stories.js` describes 24 real stories as ten chapters each, with the tropes that fit each chapter. If all ten rolls fit one story, the life is that story and its record opens. Four or more is a knock-off, seven or more is a near miss. While a life is close, that story's own events appear in the log.

| Setting | What it does | Lives that become a real story, never refusing |
| --- | --- | --- |
| Free will | Pure chance, weighted by how common a trope is | Possible for all 24, but never seen in 4,000 simulated lives |
| Drift | Sometimes leans towards a story the life already resembles | About 1 in 80 |
| Destiny | Leans hard | About 1 in 7 |

The odds on screen are the real ones for that roll.

## Known limits

- Which tropes stand for which story is from general knowledge, not checked against the sources. Stories that are still running accept "Open ending, web novel paused".
- Progress is kept in the browser only.
