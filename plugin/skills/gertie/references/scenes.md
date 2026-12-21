# Scene archetypes

Each recipe gives the layout and the timing that has worked. Times are seconds from the
moment the scene appears. The demo deck in `src/scenes/` implements the first six; build
the others from the base components and presets, adding a component when one is missing.

## Openers and structure

**Title** — kicker, one huge word or short phrase, a hairline rule, a second kicker.
Headline at 0.4–0.6, kicker 0.5 later, rule after that. 6 s.

**Chapter card** — full-bleed contrast background (`bg.title`), "Part N" between two
ornaments, title, optional sub-line. 4–5 s. Use one every four to six scenes for rhythm.

**Statement** — one sentence on the payoff background (`bg.alt`), split over two lines that
reveal 0.8 apart. 5–6 s. Once or twice per deck.

**Close** — the thesis in one line, then the next action. Hold 2 s after it settles.

## The standard scene skeleton

Most content scenes share one cadence, and keeping it is what makes a deck feel directed:

| When | What |
|---|---|
| 0.2 | kicker |
| 0.35–0.4 | headline, mask-revealed |
| 0.5–1.0 | the main figure begins |
| figure done + 0.3 | the caption line, always last |

## Numbers

**Metric table** — rows of label / before / arrow / after / delta chip. Rows arrive 0.24–0.3
apart; in each row the "after" number counts up over 1.2 and flashes, and the delta chip
pops 0.4 later. Four to six rows. 8–11 s.

**Bars at one scale** — two columns of horizontal bars sharing a single maximum, so lengths
compare across columns. Bars grow over 0.8, 0.1 apart; the second column starts 0.8 after
the first. End on a one-line reading of the difference. 7–12 s.

**Big number** — setup sentence → hold about 1 s → the number alone, counting over 1.5 with
ease-out and tabular figures, landing with a slight overshoot (scale 1.15 → 1) → a small
qualifier. Hold at least 2.5 s: under 2 s a number reads as a glitch.

**Bar and count in lockstep** — the bar and its number start together and take the same
1.3–1.6 s; the label follows 0.2 later. The one critical row takes the accent.

**N in 100** — a 5 × 20 grid of small squares, rows fading 0.28 apart, with N filled. The
caption can cross-fade to a second reading after about 6 s.

**Proportional time bar** — segments grow in sequence, each taking time in proportion to
its share: 94% over 0.9, then 6% over 0.3.

**Top five** — rows five to two arrive 0.2 apart; hold 0.7; dim the list to 40%; reveal
number one on its own and hold at least 2.5 s.

## Systems

**Layers** — three labelled boxes joined by arrows, each with a caption beneath. Boxes pop
0.8 apart with the arrow fading 0.3 before its box. 8 s.

**Pipeline with a travelling dot** — stops arrive 0.2 apart. Between stops a small dot
fades in, drops and fades out over 0.8, starting 0.45 apart, so the eye follows the record.
A struck-through old status flips to a new pill at the end.

**Round-trip flow** — a closed path with one light that stops at each node. As it arrives
the node's border flashes, a short connector grows (0.3) and a card drops in (0.5). After
the first lap the light loops at constant speed.

**Annotated code** — lines rise 0.07 apart. Chosen lines get a tinted band and a 3px gutter
bar, colour-matched to side cards that arrive 0.95, 1.2 and 1.4 in.

**Growing code** — give every line a stable id and the step it appears at. New lines slide
in from the left over 0.35 in the accent with a glow; older lines settle to about 70%
opacity. Good for building a query or config one clause at a time.

**Cause → effect beam** — two panes; a 2px line scales across in 0.7 with a small dot riding
it; the effect line lands at 0.75 and the caption at 0.95.

**Data table with one row lit** — rows rise 0.16 apart; the subject row gets a soft tint, a
3px accent bar and bold cells; status is a pill.

## Product

**Skeleton screen** — a product page made of rounded grey bars with a slow shimmer (about
1.9 s), list rows 0.15 apart. Only the element the story is about is drawn for real.
`Skeleton` is the base piece.

**Composing → result** — a "working" indicator (three dots, 0.9 s loop) shows for about a
second, then fades as the result fades in; attachments and a "sent" mark follow 0.3 and 0.5
later.

**Strike-through before → after** — a 2px line draws across the old value in 0.4, then the
new value appears in the accent.

**Capability grid with toggles** — cards arrive 0.12 apart from 0.7; about a second later
their switches flip one by one, 0.13 apart, with a snappy spring.

**Overlay on a page** — draw the page underneath in skeleton bars so a dropdown or dialog
reads as an overlay, not a slide. The panel scales from the control that opened it.

**Cursor click** — the pointer glides for about 1.4 s, presses (pointer and button both
scale to about 0.8–0.93 for 0.3), then a ripple. Slow glides cost attention and carry no
information, so keep them short.

## Argument

**Claim versus evidence** — two cards side by side; the claim arrives first, the evidence
0.6 later with the verdict colour.

**Stepped accordion** — a large label on the left, rows on the right. The open row gets a
soft tint, a 5px bar and a height reveal over 0.45. Under autoplay rows open about 3.4 s
apart; live, the presenter steps them.

**Convergence** — four cards around a hub; arrows draw inward 0.35 apart. As each lands its
card turns to the "clear" tone with a struck title and a check that pops in.

**Staircase** — steps of increasing height rise 0.16 apart, joined by curved arrows. Tint
the step that gates the rest.

**Pull quote** — one quotation on a card with an oversized quote mark behind it. Attribute
it. One per deck.

**Scoreboard** — three or four cards, each a large counting numeral over a short label.

**Checklist** — rows arrive 0.12 apart; each tick draws itself in 0.4. The unticked item,
if any, takes the accent border.

## When none of these fits

Compose from the base: `Box`, `Glyph`, `CountUp`, `Flash`, `Delta`, `Skeleton`, plain SVG
with the `drawIn` preset. Keep the standard skeleton — kicker, headline, figure, caption —
so a new scene still belongs to the deck.
