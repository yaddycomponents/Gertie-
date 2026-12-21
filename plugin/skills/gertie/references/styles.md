# Styles

A style is one file in `src/themes/`. `src/theme.js` names the active one; changing that
line restyles the whole deck. `npx gertie styles` lists them.

| Style | Mood | Reach for it when |
|---|---|---|
| `ledger` | cream paper, dusty rose and sage, storybook serif | the story is before → after and should feel warm |
| `signal` | ivory, periwinkle accent, coral and sage verdicts | a group has to decide something |
| `slate` | dark editor, pastel ink, monospace | the subject is code or engineering work |
| `neon` | cyan line work glowing on black, one orange accent | you are explaining how a system works |
| `broadsheet` | newsprint, black ink, yellow highlighter, one red mark | a speaker is arguing a case live |
| `recap` | deep violet, wide display type, yellow numbers: an older, louder recap look | it should be shared and smiled at, and the user wants that loud look |
| `storybook` | navy and candle gold, engraved capitals | the deck tells a tale or opens a keynote |

Every style shares one rule: **one accent per scene.** The loud colour marks the single
thing that matters in the frame; if two regions compete for it, one is wrong.

It has a sibling in story-style films, where every scene has its own ground: **one accent
per card.** Everything on a card is the ground, the text colour, and one accent chosen for
that ground (lime on deep green, pink on wine). The next card may use another ground and
another accent; one card never uses two. "One loud element" is about attention; "one
accent per card" is about the palette. A good recap obeys both.

Each section below says what makes the style itself beyond its tokens. Build these devices
when the deck calls for them; they are what separates a styled deck from a recoloured one.

## ledger

- **Semantics:** rose is before, the problem; sage is after, the fix. Cream is the normal
  page, rose backs title and chapter cards, sage backs the payoff.
- **Type roles differ in face, not just size:** serif for headlines, sans for sentences,
  mono for every number and label.
- **Ornament:** small diamonds either side of a kicker; a double-rule frame on the title.
- **Cards:** a 3px bar on the left edge carries the tone. The subject of the deck keeps one
  tone throughout, everything else is neutral, so one hue tracks the subject across scenes.
- **Caption pill:** one line, bottom centre, always the last thing to arrive.
- **Stamp:** a small circle with a solid ring and a dashed inner ring, tilted about −9° and
  overhanging a card corner. Once per deck.

## signal

- **Semantics:** periwinkle is the neutral accent; coral means blocked, honey (`#D9A441`)
  means caution, sage means clear. Add honey as a token before using it.
- **Masthead chrome on every scene:** a zero-padded mono tag (`003 · LABEL`), a serif
  headline at 0.12 s, the body, and a caption that lands last.
- **Chapter card:** a full-bleed tinted card with a huge watermark numeral, "CHAPTER n OF 5",
  the title and an italic sub-line. Tint the card with that chapter's verdict hue.
- **Diagrams carry the data:** boxes pop with a spring, connecting lines draw in 0.5 s,
  elements arrive 0.12–0.3 s apart. Text stays at caption length.
- **Cards:** radius 12–14 and a soft two-layer shadow.

## slate

- **One frame for the whole film.** An editor-like window (side list, main pane, optional
  lower pane, side conversation) stays put; a `focus` value dims the rest to about 55% and
  gives the active region a 2px accent top border, on a 0.35 s transition.
- **Monospace inside panes, always.** Sans is for narration cards only.
- **Colour roles:** green for additions, red for removals, teal for filenames and numbers,
  peach for arrows and status, lilac for the primary accent.
- **Typed text:** about 42 characters a second for prose, about 95 for a short prompt so it
  finishes in roughly 0.6 s and holds. Documents appear at once; typing a long document
  character by character is too slow to watch.
- **Diffs:** a line-number gutter, a ± column, and rows tinted at 12–14% alpha.
- **Restraint:** no saturated fill wider than a pill, since a bright full-width bar reads as
  a glowing band on video. No gradients beyond one faint radial glow.
- **Layout:** if a line wraps, shorten the copy rather than shrink the font. No empty region
  taller than about two lines: top-align, and remove an empty pane so its neighbour widens.

## neon

- **Light exists only as line and glow.** No mid-grey panels. Panels are near-black with a
  1px cyan line at low alpha.
- **Glow is stacked:** three to five shadows of growing radius. One soft shadow reads as
  blur. On text of 24px or smaller use a tight pair (`0 0 1px`, `0 0 5px`) instead of
  `tokens.glow`.
- **Orange is reserved** for one beat per frame: the active line, the travelling light on
  its return leg, the caption on the final beat.
- **One travelling light.** A single dot moves along the path and stops at each node; the
  node flashes as it arrives. Never one light per segment.
- **Self-tracing borders:** a panel's outline draws itself in about 0.65 s, linear, and its
  content fades in at 0.45 s.
- **Perspective floor:** a faint grid scrolling slowly under every scene, at about 30%
  opacity, fading out toward the top.
- **Easing:** one curve for beats, linear for anything that loops — linear reads as
  "always running".
- **White is tinted:** never pure `#fff`; desaturated blues read grey on a projector.

## broadsheet

- **Square corners, no shadows.** Depth comes from rules: a 3px rule over a 1px rule.
- **Front page as title:** a nameplate, a dateline row, a centred headline with an italic
  deck beneath, and three teaser columns that open with drop caps (about 4em, heavy).
- **Highlighter:** active lines get the yellow background and everything else dims to about
  40%. `tokens.flash.good` is that yellow.
- **The red mark, once.** Yellow marks every beat; red marks the one thing to remember, on
  the final beat, and the caption bar turns red with it.
- **Running header** on every page after the first: nameplate, section, page number, rule.
- **Write your own nameplate and motto.** Do not echo a real newspaper's.

## recap

- **One stat per frame:** a setup sentence → hold → the giant number alone → a small
  qualifier. No axes, gridlines or legends.
- **Numerals are huge** — 300–700px on a 1080p frame — with tabular figures while counting
  and tracking of −0.02 to −0.05em above 200px.
- **Text sits on a flat field.** Put texture and gradient behind shapes, never behind words.
- **Chapters change the accent, not the type.** One palette per act; type colours constant.
- **Objects:** most pages have none, and big-number and list pages never do. When a page
  has one, it is a single object, centred, 50–60% of the width, tinted to the page's palette.
- **Grain** at 4–8% hides gradient banding after video compression.
- **Avoid thin saturated-red detail;** video compression smears it.
- **Build your own identity.** Borrow the structure of a recap, not another brand's look,
  layouts or music.

### Grounds: the current recap look

Recaps now change ground every scene rather than holding one page colour: a deep tinted
ground (wine, forest, ink blue, near-black), one accent per card, soft liquid edges or
swirls behind shapes (never behind text), and grain over everything. Build it with
`grounds` in the style file and `ground: '<name>'` on each scene (kits.md, "Grounds"), so
the palette lives in one file and a new style recolours every scene.

## storybook

- **Foil lettering:** headlines take a gold gradient clipped to the text
  (`#b8892b → #f1d27a → #c99a32`, about 100°).
- **Heading block:** a small-caps kicker with a hairline either side, the title mask-revealed
  0.15 s later, an italic sub-line fading at 0.6 s.
- **Two card materials:** parchment (light, warm, enters slightly over-rotated and settles)
  and stone (dark, a 1px gold line at low alpha).
- **Ambient backdrop:** small stars and slow-bobbing lights placed by a fixed formula so
  every render is identical, and kept in the side margins so they never cross a headline.
- **A recurring character or object** may anchor the deck: it enters with a soft spring,
  idles with a slow bob, and reacts on the beats that matter.
- **Invent the world.** Use your own names, houses and creatures rather than an existing
  story's.

## Fonts the user asks for by name

Many brand faces cannot be served from Google Fonts. Use an open family with the same
character, and say which one you used:

| They ask for | Use |
|---|---|
| a wide or extended display face | Archivo at `wdth` 110–125, or Anybody up to 150 |
| a condensed display face | Archivo at `wdth` 62–75, or Roboto Flex down to 25 |
| a geometric sans (the Circular or Gotham family of looks) | Archivo at `wdth` 100, or Montserrat |
| Apple's system face (SF Pro) | Inter, or Inter Tight for display |
| a grotesque with width options | Mona Sans (`wdth` 75–125) |

Request the width axis in the font URL (for example
`family=Archivo:wdth,wght@62..125,100..900`) and set it with `font-stretch` or
`font-variation-settings: 'wdth' 120`. **Never fake a width** by scaling or squeezing a font
that has no width axis: the strokes distort and it reads as broken.

## Your own style

When the user has brand colours, make a style from them instead of picking a built-in one.
Five choices are enough; `defineTheme` derives every other token (muted text, rules,
tints, flashes, the title and payoff backgrounds) and pulls accent text toward the ink
until it is readable.

```bash
npx gertie theme acme --paper "#FFFFFF" --ink "#0F172A" --accent "#FF5A1F" \
  --good "#0E9F6E" --bad "#E11D48" --display "Space Grotesk" --body "Inter" --mono "JetBrains Mono"
```

This writes `src/themes/acme.js`, switches `src/theme.js` to it and prints a contrast
report. A font flag may carry its weights the way Google Fonts writes them:
`--display "Space Grotesk:wght@500;700"`. Without them only the regular weight loads and
bold is faked by the browser, so name the weights (headlines use 700, the kits use 600).

The file it writes is short and meant to be edited afterwards:

```js
import { defineTheme } from './_base.js'

export const { meta, tokens, ease, dur, spring } = defineTheme({
  id: 'acme', name: 'Acme', mood: 'our own brand',
  fonts: 'https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@500;700&family=Inter:wght@400;600&family=JetBrains+Mono:wght@400;700&display=swap',
  paper: '#FFFFFF', ink: '#0F172A', accent: '#FF5A1F', good: '#0E9F6E', bad: '#E11D48',
  font: { display: "'Space Grotesk', system-ui, sans-serif", body: "'Inter', system-ui, sans-serif", mono: "'JetBrains Mono', ui-monospace, monospace" },
  radius: 8,
  // Added by hand: replace any derived token, group by group.
  overrides: { bg: { title: '#0F172A' }, type: { eyebrow: '1.3cqw' } },
})
```

- **paper / ink** — page and text. A dark paper with a light ink gives a dark style.
- **accent** — the one loud colour: kickers, title cards, the selected thing.
- **good / bad** — after and before, fix and problem. They must be told apart by lightness
  as well as hue.
- **fonts** — one stylesheet URL, fetched from the network when the deck loads. Ask for
  every weight you use, and use open-licence families unless the user holds a licence for
  theirs.
- **font.mono** — sets every kicker, label, number, and the level's cards and counters.
  A brand with two fonts still needs a choice here: pass `--mono`, or point `mono` at the
  display font for a brand that has no monospace. Left out, it falls back to the system's.

Take the colours from the user's brand guide, site or logo; ask rather than guess.

**When the contrast report shows a ✗**, keep the brand colour and replace the derived
token that failed, in `overrides`: `text.muted` or `text.eyebrow` for text on the page,
`bg.title` or `bg.alt` for a card whose text is hard to read, `data.beforeNum` /
`data.afterNum` for figures. Then run `npx gertie theme <id>` (the id alone) to print the
report again. Title and payoff cards are deepened automatically until their text passes,
so a ✗ there means an override is fighting it.

Then run `npm run shots` and read the sheet before writing scenes. A brand style still
needs the rule every style shares: one accent per scene.

To go further than five colours, copy the closest built-in file in `src/themes/` and edit
every token by hand, keeping every key.
