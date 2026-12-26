# Ion exchange, from bead to plant

![The opening screen: a glass softener with calcium and magnesium filling the resin bed](preview.png)

Eleven interactive problems and a resin guide for difficult contaminants. Predict what will happen, change the variables on a drawn machine, then see the theory and the worked steps with your own numbers.

**To use it:** download `index.html` and open it in a browser. It is one file and works offline, apart from its web fonts. Choose the language at the top right: English, Tagalog, Spanish or Portuguese.

[![Three lessons in motion: a softener, four blended streams and a deionizer](../media/ion-exchange.gif)](../media/ion-exchange.mp4)

[Watch the video, 34 s](../media/ion-exchange.mp4)

## What it covers

| Book chapter | Lessons |
|---|---|
| 1–2 | Bar chart of the ions; lime and soda softening |
| 3 | What resin prefers; one softener run; salt dose and bypass; blending four streams; acid and caustic regeneration |
| 4 | Scaling a lab column up to a plant vessel |
| 5 | Deionizer sizing; hydraulic check; ordering the units; resins for arsenic, barium, boron, chromium, lead, nickel, radium and uranium |

## Source

Based on Anthony M. Wachinski, *Environmental Ion Exchange: Principles and Design*, second edition, CRC Press, 2017. The problems are restated and cited by page. The book is not included here. Where its printed numbers disagree with each other, the lesson says so.

This is for learning. A real design needs the resin maker's data, a column test and a qualified engineer.

## Changing it

The parts are in `src/`. You need Node.js.

```
cd src
node test.mjs    # checks the model against the book's answers
node build.mjs   # writes ../index.html
```

- `model.mjs`: the calculations
- `text.js`: the English text
- `lang.js`: translations, keyed by the English text. If you change an English sentence, change its key here too.
- `figs.js`: the drawings
- `ui.js`, `page.html`: controls, layout and styles
- `kit/`: isometric drawing kit, MIT License (see `kit/LICENSE`)

## Get the book

This lesson is an unofficial study aid. It isn't affiliated with or endorsed by the authors or publishers, and it doesn't replace the book. Please buy from the original publisher:

- A. M. Wachinski, *Environmental Ion Exchange: Principles and Design* (2nd edition, CRC Press, 2017): [Routledge / CRC Press](https://www.routledge.com/Environmental-Ion-Exchange-Principles-and-Design-Second-Edition/Wachinski/p/book/9781498748353)
