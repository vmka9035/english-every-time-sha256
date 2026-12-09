# Deck content rules

The bundled deck lives in `deck.json` and is validated at build time.

## Fields

- `id` — unique lowercase ASCII identifier, usually the term itself. Never reuse or rename an existing `id`, because progress is stored by `id`.
- `term` — the English word or short phrase.
- `transcription` — British IPA in slashes, optional.
- `translation` — short Russian translation, 1–4 words, no full sentences.
- `example` — one natural sentence of 6–12 words that shows the word in a common context.
- `level` — `A2`, `B1` or `B2`.

## Style

- Examples are original, written for this project; do not copy sentences from dictionaries or course books.
- Use British spelling in examples (`realise`, `neighbour`, `practise`).
- Keep examples neutral and everyday: work, home, travel, study, health, small decisions.
- Do not include proper names, brands or culture-specific references.
- Avoid duplicate terms, even with different `id`s.

## Checking

Run `npm run validate:deck` after any edit. The script fails on missing fields, unknown levels and duplicate `id`s.
