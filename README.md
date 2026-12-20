# The Short List

A fan-made, responsive sex-appeal leaderboard for a very specific cast: seven Gregs and seven Chrises, all fantasy dwarfs, ranked from sexiest to least sexy. Prepared for Chris the dwarf whisperer.

**Live:** <https://lukeet332.github.io/fittest-dwarves/>

## What it does

- Shows both window boards, then the full 14-dwarf ranking.
- Shows the right face on the top-seven heat check, on every ranked card, and as a thumbnail in every scorecard row, with the name and sex-appeal rating.
- Search and filter the ranking by name, expression, or window (The Gregs / The Chrises).
- Select any subset into a dossier (saved in `localStorage`).
- Open a pre-filled email to Chris the dwarf whisperer at `hello@kerbside.energy` with the ranking inside.
- Copy the dossier as a fallback.
- Keeps a small corner for Omar, the Somali-born rival dealer across the road who haggles every quote on the Greg/Chris window boards.
- Works as plain HTML, CSS, and JavaScript with no build step, no analytics, and no tracking.

## Fictional cast

The Gregs and Chrises are fictional fantasy-dwarf characters built around supplied photos of Greg and Chris. They are not people with dwarfism: the bodies, beards and scores are fiction. The ranking from sexiest to least sexy is a joke, not a real measure of anyone's attractiveness.

The site no longer contains athlete profiles, sports statistics, source lists, or the older height-ranking material. The only personal-ish thing kept in the browser is the dossier selection.

## Preview locally

```bash
python3 -m http.server 4173
```

Open <http://localhost:4173/>.

## Files

| File | Purpose |
| --- | --- |
| `index.html` | The page: hero + heat check, windows, 14-card ranking, scorecard, nemesis, small print, dialog |
| `styles.css` | Layout, responsive styles, neon theme, self-hosted fonts, nemesis plaque |
| `app.js` | Search, filters, dossier selection, mailto builder, copy fallback |
| `assets/` | The Gregs and The Chrises window boards, plus `assets/dwarfs/` with one portrait per ranked entry |
| `fonts/` | Latin subsets of Anton, DM Sans, and IBM Plex Mono |
| `favicon.svg` | Site icon |
| `404.html` | Themed not-found page |

## The send flow

The primary button opens a `mailto:` URL in the visitor's own email client. The site does not send an email itself. The target address is `CHRIS_EMAIL` at the top of `app.js`.

If the site is moved behind a backend later, the same dossier payload could be posted to a server endpoint instead.

## Publishing

The repository is published from the `main` branch root with GitHub Pages:

```bash
git add .
git commit -m "Replace athlete rankings with the Greg/Chris leaderboard"
git push origin main
```

No action is required by visitors beyond opening the URL.
