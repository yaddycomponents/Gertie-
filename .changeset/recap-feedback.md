---
"gertie": minor
---

Fixes from a real build of a year-in-review film.

- The agent talks less: every message fits a phone screen, and the treatment is a short list with an example.
- A named look ("like Wrapped") requires the user's reference or a search of the current edition, shown as images. Figma advice for limited plans.
- The look test replaces the style frame: the two most different beats in one or more candidate looks, shown as a sheet before the rest is built.
- Year in review gets a catalogue of devices and a rule against neighbouring scenes sharing a layout; styles gets grounds, "one accent per card" and a font substitution table with real width axes.
- `npm run shots` now reports text cut off by its box, text drawn over text, one-word headline endings, and contrast against the actual pixels; skips invisible elements; and shoots a mid-motion filmstrip for scenes on the scene clock.
- New recap kit (`Grain`, `Swirl`, `BigNum`, `Sticker`, `Confetti`, `BarList`, `TradingCard`), per-scene `ground` tokens with `useGround()`, and `transition: 'cut' | 'fade' | 'wipe'` in Stage.
- `CountUp` takes `font` and `style`; `Kicker` takes `font`, `upper` and `track`; `MaskReveal` stops clipping once the headline has landed.
- `npx gertie init` makes a git repository with a first commit.
- Ledger's title, payoff, muted and sage colours, pills and feature subtitles reach readable contrast.
- Design guide extended with hierarchy rules (grey first, weight and ink before size, three ink levels, self-explaining values), spacing from a scale with space between groups, line length and baselines, and colour on coloured grounds; new `references/craft.md` covers colour ramps, two-layer shadows and elevation, text over pictures, and recreated product screens.
- `npm run shots` also reports grey or see-through text on a coloured ground, and more than four large type sizes in one frame.
- Quiet text on title and payoff cards (`text.onDarkMuted`) is now a solid colour tinted toward the card in every style and in `gertie theme`; ledger's cards are deeper so their text reads.
