# Department of Reincarnation

A prototype for Isekai Trash Simulator. You are a goddess's clerk at Window 7. Pull random trope slips from a machine, stamp six of them onto each applicant's form, and file it before the office closes.

```
node prototypes/reincarnation-office/play.mjs                 # play at http://localhost:5180
node --test prototypes/reincarnation-office/office.test.mjs   # check the rules and the story files
node prototypes/reincarnation-office/odds.mjs                 # see how often real stories come out
```

## How a real isekai comes out

`stories.txt` lists 40 real series, with the tropes that fit each one in every box. If five or six boxes on a form match the same series, the player has recreated it and its file opens in the cabinet.

- Every slip is a random draw from the shared catalogue in `data/tropes/`: 1,032 of the 1,621 tropes fit one of the six boxes.
- Slips used by a series are twice as likely as the rest. Each slip also has a 9% chance of coming from a series that already matches the form.
- Taking one pull per box and stamping at random recreates a series roughly once in 4,300 forms. Following the file numbers with 14 pulls per form does it on about 45% of forms. The game day allows about 13 pulls for each of the four forms it asks for.

Which tropes fit which series was decided from the catalogue and general knowledge, and has not been checked episode by episode.

## Files

| Path | What it is |
| --- | --- |
| `stories.txt` | The real series and the tropes that match them. |
| `build.mjs` | Checks `stories.txt` against the catalogue and writes `public/data.json`. |
| `public/game.js` | The rules: boxes, pulls, notices, requests, pay. |
| `public/people.js` | The applicants and how they are drawn. |
| `public/ui.js`, `style.css`, `index.html` | The desk. |
