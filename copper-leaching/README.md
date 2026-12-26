# From ore to cathode

An interactive lesson on leaching copper from ore, moving it from water to an organic phase, and plating it as metal. It has fifteen problems worked from a mining handbook, plus a whole plant to run.

[![Three lessons in motion: a leach heap, a plating cell and a whole plant](../media/copper-leaching.gif)](../media/copper-leaching.mp4)

[Watch the video, 36 s](../media/copper-leaching.mp4)

Download `index.html` and open it in a browser. Everything is in that one file.

## Languages

English, Tagalog, Spanish and Brazilian Portuguese. Pick one from the menu in the bar. The lesson remembers the choice, and otherwise follows the browser's language. Add `#tl`, `#es`, `#pt` or `#en` to the address to link to a language.

The Tagalog, Spanish and Portuguese texts were translated by Claude (AI). They have not been reviewed by a native speaker who works in the field, so have one check the technical terms before you teach from them.

## Changing the lesson

```
node build.mjs           # rebuilds index.html from src/
node test/book.js        # checks the models against the book's answers
node test/languages.js   # compares each language with English
```

`languages.js` lists text that is identical in both languages and numbers that differ. It reports one known difference: Spanish writes "1990s" in words.

| File in `src/` | What it holds |
|---|---|
| `model.js` | The calculations, with no drawing code |
| `figs.js`, `kit.js`, `iso.css` | The machine drawings |
| `strings.js`, `strings2.js` | All English text. The second file holds the problems added later |
| `tl.js`, `es.js`, `pt.js`, and the same with a `2` | The translations |
| `app.js`, `page.html`, `style.css` | The page |

To add a language, copy `es.js` and `es2.js`, change the text, then add its code to `build.mjs`, a script slot and a menu option in `page.html`, and the file list in `test/languages.js`. Anything left out shows in English.

## Source

Based on *Copper Leaching, Solvent Extraction, and Electrowinning Technology*, edited by Gerald V. Jergensen II (SME, 1999). The problems are restated, with page references. The book is not in this repository. The end of the lesson lists places where the book's printed numbers disagree with each other.

The drawing kit in `kit.js` and `iso.css` has its own licence, in `src/KIT-LICENSE`.

## Limits

This is for learning. It is not a design or safety document. Each problem states what its model leaves out, and costs and exposure limits are from 1999.

## Get the book

This lesson is an unofficial study aid. It isn't affiliated with or endorsed by the authors or publishers, and it doesn't replace the book. Please buy from the original publisher:

- G. V. Jergensen II (ed.), *Copper Leaching, Solvent Extraction, and Electrowinning Technology* (SME, 1999, ISBN 978-0-87335-183-6): [SME (publisher’s site)](https://www.smenet.org/)
