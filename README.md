# Malay101

A free Malay grammar website: https://malay101.mrwengkb.com

It is for adults who have already learned other languages and know English and Chinese. Sentence structure comes first, affixes (*imbuhan*) second, and vocabulary grows from both.

- Five modules: sentence structure, affixes, noun builders and particles, standard and spoken Malay, then numbers, time and politeness
- Root families, and loanwords grouped by source language
- Two drills: building *meN-* verbs, and sentence structure
- Search across words, rules and examples (press `/`)
- Switches for spoken Malay, é marks for the /e/ sound, Chinese, and word-by-word glosses
- Tap a word with a known breakdown to see its root and affixes

## How it works

It is vanilla HTML, CSS and JavaScript with JSON data: no server code, no dependencies and no build step.

| Path | Contents |
| --- | --- |
| `js/app.js` | Pages by address (`#/m2/men`) and the saved switches |
| `js/renderer.js` | Loads the data and draws the pages and word breakdowns |
| `js/drill.js` | The two drills and the *meN-* rules |
| `js/search.js` | Search |
| `data/curriculum.json` | Modules, chapters, example sentences and the sentence structure drill |
| `data/affixes.json` | Affix rules, *meN-* drill roots and more word breakdowns |
| `data/roots.json` | Root families |
| `data/loanwords.json` | Loanwords |
| `data/taling.json` | Words with the /e/ sound, spelled with é |
| `tools/check.mjs` | Checks that the data is consistent |

To run it on your own computer, serve this folder and open http://localhost:8000. Opening `index.html` as a file does not work.

```bash
python3 -m http.server 8000
```

After changing data, run the check:

```bash
node tools/check.mjs
```

[DESIGN.md](DESIGN.md) has the data format and the content rules. Read it before adding words or sentences. Source downloads are kept outside the repository in `../Malay101-raw/`, because everything here is published.

## Links

Words link to [MyDict](https://mydict.mrwengkb.com), a Malay dictionary, as `https://mydict.mrwengkb.com/#word`.

## Sources

Example sentences marked "Tatoeba" come unchanged from [Tatoeba](https://tatoeba.org/) under [CC BY 2.0 FR](https://creativecommons.org/licenses/by/2.0/fr/deed.en), with each contributor credited beside the sentence. The [Sources and credits](https://malay101.mrwengkb.com/#/credits) page lists the rest.
