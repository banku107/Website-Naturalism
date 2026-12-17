# Good by Nature

An interactive explainer of Aristotelian and neo-Aristotelian naturalism for teens: what makes a living thing good, and what that means for people.

Plain HTML, CSS and JavaScript. No build step, no dependencies.

## Run it

Open `index.html` in a browser, or serve the folder:

```
python -m http.server 8000
```

Then visit http://localhost:8000.

## Put it online

It is a static site, so any static host works: Vercel, Netlify, GitHub Pages or Cloudflare Pages. Upload the whole folder; `index.html` is the entry point. The `.taste-skill/` and `art/` folders are not needed online.

## What's in it

- `index.html`: all the content.
- `css/style.css`: tokens at the top (colours, type sizes, spacing), then one block per section.
- `js/main.js`: hero crossfade, the five-step accordion, and the activities, each with its data at the top of its block:
  - "Judge a living thing" (`KINDS`)
  - the virtue dial (`V`)
  - "What would a good human do?" dilemmas (`DILEMMAS`)
  - "Which virtue is your strength?" quiz (`VIRTUES`, `QUESTIONS`)
  - "Aristotle: true or false?" (`FACTS`)
  - laurels: one per finished activity, saved in the visitor's browser only (`localStorage` key `gbn-laurels`)
- `img/`: web-sized photos, `acorn-mask.svg` (the acorn shape used for every picture), and `px/` pixel art.
- `art/`: Aseprite sources for the pixel art (meander border, acorn, oak, wolf, bee, human, owl, laurel).

## Sources for the philosophy

- Aristotle, *Nicomachean Ethics*: function and flourishing (Book I), virtue as a mean and habit (Book II), courage (Book III), friendship (Books VIII–IX).
- G. E. M. Anscombe, "Modern Moral Philosophy" (1958).
- Peter Geach, *The Virtues* (1977): "Men need virtues as bees need stings."
- Rosalind Hursthouse, *On Virtue Ethics* (1999): the four ends of a social animal.
- Philippa Foot, *Natural Goodness* (2001): natural goodness, the free-riding wolf, promising.
- Michael Thompson, *Life and Action* (2008): natural-historical judgments ("the wolf hunts in packs").

## Picture credits

All pictures are from Wikimedia Commons, cropped and masked to an acorn shape. Full credits with licence links are in the site footer.

| File | Title | Author | Licence |
|---|---|---|---|
| aristotle.jpg | Aristotle Altemps Inv8575 | after Lysippos | Public domain |
| wolf.jpg | Gray Wolf (Canis lupus) | Derek Bakken | CC BY 2.0 |
| bee.jpg | Western honey bee on a honeycomb | Matthew T Rader | CC BY-SA 4.0 |
| oak.jpg | Old oak tree in Florham Park NJ | Leifern | CC BY-SA 3.0 |
| acorn.jpg | Quercus robur acorn - Keila | Ivar Leidus | CC BY-SA 4.0 |
| helmet.jpg | Corinthian Helmet - Benaki Museum, Athens | Joyofmuseums | CC BY-SA 4.0 |
| kylix.jpg | Kylix Theseus Aison MNA Inv11365 | (painted by Aison) | CC BY 2.5 |
| owl-coin.jpg | Tetradrachm Athens reverse CdM Paris | not named | CC BY 2.5 |
| stele.jpg | Grave stele depicting a handshake between two men | George E. Koronaios | CC BY-SA 4.0 |
| amphora.jpg | Attic black-figure amphora by Leagros Group | J. Paul Getty Museum | CC0 |
| school-of-athens.jpg | The School of Athens by Raphael (Vatican) | Maksim Sokolov | CC BY-SA 4.0 |

CC BY-SA images that were cropped or masked are shared under the same licence.

The creature picker's sliding selection is adapted from a Uiverse.io radio group by Yaya12085 (MIT licence).
