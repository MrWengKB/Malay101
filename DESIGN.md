# Malay101: Architecture and Design

**Repository:** `MrWengKB/Malay101` · **Live:** https://malay101.mrwengkb.com
**Stack:** vanilla HTML, CSS and ES6 modules with JSON data. No dependencies, no build step.
**Audience:** experienced adult language learners, fluent in English and Chinese, who know languages such as Japanese, Korean, German or Italian.

## 1. Philosophy

1. **Syntax as trunk, vocabulary as branches.** No situational dialogues. Lessons follow the syntactic skeleton and the affix system (*imbuhan*). High-frequency root families branch off each grammar node.
2. **English first, Chinese and other anchors second.** English is the language of the UI and explanations. Chinese glosses and cross-language comparisons are used where they work faster, and Chinese can be switched off.
3. **No grammar-term fluff.** Comparison tables, sound-change charts and direct rules.
4. **Two registers.** *Bahasa baku* is the foundation. A global switch shows the spoken form.

## 2. Cross-linguistic anchors

- `c` is unaspirated /tʃ/, the same as Italian *ciao*. For Chinese readers, compare it to Pinyin `c` (Kevin's choice, not `j`) and always state the difference: Pinyin `c` is /tsʰ/, further forward and with a strong puff. Never /k/ or /s/.
- `e` is schwa by default (*kelas, sebelum, belum*, and *bela* "care for"), like Pinyin `e` in 了 and 的. The minority sound /e/ is shown as `é` by the helper (*méja, téh*, and *béla* "defend").
- Even syllable timing and unaspirated `p t k`, close to Italian and Mandarin.
- Italian: head-initial noun phrases (*rumah besar* = *casa grande*).
- Chinese: no inflection; *sudah, sedang, akan* beside 了, 在, 将; *kita* and *kami* beside 咱们 and 我们.
- German, Japanese, Korean: affixes compared with *be-* verbs, 自動詞 / 他動詞 and particles.

## 3. Structure

```text
index.html            shell, header toggles
favicon.*             slanted red MY above upright blue 101 (apple-touch-icon.png has a pale yellow background)
css/style.css         design tokens and layout
js/app.js             hash router, saved toggle state
js/renderer.js        data loading, inline markup, pages, breakdown popover
js/drill.js           meN- builder (rule engine and feedback), syntax drill
js/search.js          client-side search over words, rules and examples
data/curriculum.json  modules, chapters, example sentences, syntax drill
data/affixes.json     rule tables, meN- drill roots, breakdowns of words outside the root families
data/roots.json       root families
data/loanwords.json   loanwords by source language
data/taling.json      every word on the site with /e/, spelled with é
tools/check.mjs       consistency check: node tools/check.mjs
```

## 4. Curriculum

| Module | Chapters |
| :--- | :--- |
| **M1 Syntax Skeleton** | sounds · word order · pronouns · negation · aspect and helping words · questions · prepositions · comparison · joining words |
| **M2 The Affix Engine** | ber- · ter- · meN- · di- and the zero passive · -kan and -i |
| **M3 Nominalization & Discourse** | noun builders · particles · doubling |
| **M4 Register Shift** | two registers · affixes that disappear · contractions |
| **M5 Numbers, Time & Manners** | numbers · time · politeness and reactions |

Routes: `#/credits`, `#/m1`, `#/m2/men`, `#/roots/ajar`, `#/loanwords`, `#/drill`, `#/drill/syntax`.

## 5. Data

Inline markup in text: `*Malay*`, `[tag]`, `_foreign word_`, `**strong**`. Malay words with a known breakdown become tappable by themselves.

Example sentence:

```json
{ "id": "neg-1", "baku": "Saya belum makan lagi.", "gloss_literal": "1SG not.yet eat more",
  "colloquial": "Belum makan lagi.", "colloquial_literal": "not.yet eat more",
  "gloss_en": "I haven't eaten yet.", "gloss_zh": "我还没吃。" }
```

- Each literal gloss has exactly one item per word, because the page stacks them. `colloquial` is left out when speech is the same.
- There is no `baku_marked` or `tokens` field. `taling.json` marks é everywhere at once, so a word cannot be marked in one place and missed in another. For pairs that differ only in this vowel, type the `é` directly in the data.
- Sentences taken unchanged from Tatoeba carry `"source": "id/contributor"` for `baku` and `"source_colloquial"` for `colloquial`. The page shows the credit that CC BY 2.0 FR requires. Never put a source on a reworded sentence. Prefer contributors who list Malay as their native language.
- `roots.json` follows the original schema, plus `gloss_zh` on derived words.
- `"zh": true` on a table or callout hides it when the ZH switch is off.
- Words link to MyDict as `https://mydict.mrwengkb.com/#word`. Set `"dict": false` on any word MyDict lacks.

## 6. Content rules

- Before adding a word that contains `e`, look it up at prpm.dbp.gov.my. Kamus Dewan prints /e/ as é and leaves schwa unmarked. Add /e/ words to `taling.json`. Use the dictionary to check facts only, never to copy definitions. Its robots.txt asks for 10 seconds between requests.
- Use MIMOS (GFDL, GPL) and Kaikki / Wiktionary (CC BY-SA) to check forms and origins only. Copying their text would put their share-alike terms on this site. Do not use OpenJLPT-Malay as evidence of natural Malay: its Malay is AI-translated.
- Downloads and working files live in `~/GitHub-repos/Malay101-raw`, never in this repo.
- *Dia* and *beliau* are always “he/she” and 他/她, *-nya* is “his/her” and 他/她的, unless the Malay makes the gender clear. *Mereka* is “they” and 他们.
- Translations say only what the Malay says. *Beg ini tidak terangkat* is “This bag can't be lifted”, not “too heavy to lift”.
- Prefer Malaysian standard words: *maklumat*, not *informasi*, in examples.

## 7. Look

Paper background `#FAF9F6`, ink `#1E1E1E`, hairlines `#E5E2DC`, teal accent `#2A6F6E`. Sans serif for text, monospace for tags. No streaks, badges or confetti.
