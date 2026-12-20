# The Short List

A responsive, static scouting report for Chris the dwarf whisperer: seven elite athletes with dwarfism, reduced to their public sporting numbers.

**Live:** <https://lukeet332.github.io/fittest-dwarves/>

## What it does

- Search and filter the seven athletes by name, country, number, or discipline.
- Select any subset into a dossier (saved in `localStorage`).
- Open a pre-filled email to Chris the dwarf whisperer at `hello@kerbside.energy` with the dossier inside.
- Copy the dossier as a fallback.
- Works as plain HTML, CSS, and JavaScript with no build step, no analytics, and no tracking.

“Numbers” means public sporting numbers: heights, lifts, medals, and finish times. It does not mean phone numbers. No private contact details were collected, and the site has no backend.

The visual theme is a red-neon late-night showbill with window-framed cards. It deliberately keeps the focus on the athletes' performances rather than sexualised framing.

## Preview locally

```bash
python3 -m http.server 4173
```

Open <http://localhost:4173/>.

## Files

| File | Purpose |
| --- | --- |
| `index.html` | The page: hero, window cards, numbers table, method, sources, dialog |
| `styles.css` | Layout, responsive styles, neon theme, self-hosted fonts |
| `app.js` | Search, filters, dossier selection, mailto builder, copy fallback |
| `fonts/` | Latin subsets of Anton, DM Sans, and IBM Plex Mono |
| `favicon.svg` | Site icon |
| `404.html` | Themed not-found page |

## The send flow

The primary button opens a `mailto:` URL in the visitor's own email client. The site does not send an email itself. The target address is set as `LUKE_EMAIL` at the top of `app.js`.

If the site is moved behind a backend later, the same dossier payload could be posted to a server endpoint instead.

## Data and sources

Compiled 20 December 2026 from public sources. The full source list is in the “small print” section of the site. Some figures are press reports rather than official records and are labelled as such. “Fittest” is an editorial shortlisting choice, not an official ranking.

## Publishing

The repository is published from the `main` branch root with GitHub Pages:

```bash
git add .
git commit -m "Build The Short List"
git push origin main
```

No action is required by visitors beyond opening the URL.
