# Isekai Trash Simulator

A game about collecting isekai tropes. The first piece is the **Book Of Tropes**: the full list of what players can collect, and an app to browse it.

## Run it

Needs Node 20 or newer. There is nothing to install.

```
npm start    # builds the data and serves the app at http://localhost:5173
npm test     # checks the trope lists
```

## Where things are

| Path | What it is |
| --- | --- |
| `data/tropes/*.txt` | The tropes, one file per category. Edit these. |
| `data/works.txt` | The series a trope can point to. |
| `scripts/build-data.mjs` | Checks the lists and writes `app/data/tropes.json` and `app/data/index.json`. |
| `app/` | The browsing app: plain HTML, CSS and JavaScript. |

## Add a trope

Each category file starts with `# Name | id | blurb`. Subcategories are `## Name | blurb`. Every other line is one trope:

```
Truck-kun | 5 | The delivery truck that has sent more people to fantasy worlds than any god. | mushoku,uncle
```

The parts are the name, how common it is from 1 (one of a kind) to 5 (everywhere), the description, and the series it appears in. The series part can be empty. The build stops with a file and line number if something is wrong.

A trope's id is made from its name, so renaming a trope changes its id. Once the game has save files, that will matter.

## How the list was made

- Titles and tags of the 1,303 entries tagged "isekai" in [anime-offline-database](https://github.com/manami-project/anime-offline-database) (release 2026-27) were scanned for recurring themes. None of that data is copied here.
- Genre pages were read for conventions: Wikipedia on isekai, TV Tropes on trapped-in-another-world, villainess and slow life stories and on cheat powers, Moegirlpedia on banished-from-the-party stories, a survey of translated isekai manga in the Journal of Anime and Manga Studies, and Anime News Network's 2025 report on the genre.
- The tropes, descriptions, rarity numbers and series references were then written by Claude from that reading and general knowledge of the series. The rarity numbers are estimates, not counts, and the series references have not been checked episode by episode.
