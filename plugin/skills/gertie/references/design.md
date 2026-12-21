# Design: colour, type, layout and the generated look

A generated frame looks generated because every choice in it was the average one: a dark
ground with coloured glows, a glass card, a pill of a different bright colour for every
number, a heavy condensed headline squeezed tight, spaced-out capitals above everything.
None of these is wrong once. Together, and unchosen, they read as nobody decided anything.

Banning them is not enough: take one away and the next average arrives. The cure is to
decide first and to let every pixel answer to the decision.

## Decide the direction first

Before the first scene, write the direction in the treatment as one sentence that names
its source:

> *A year in review for a finance team, set like an annual report: ivory paper, one deep
> green, a serif for figures, numbers as large as the page allows.*

> *A launch film for a developer tool, in the voice of its terminal: near-black, one
> phosphor accent, monospace throughout, cuts on keystrokes.*

The source is the subject's own world (its product, its trade, its printed matter) or a
reference the user chose. A direction that could describe any film is not a direction yet.
Then pick the built-in style closest to it, or make the user's own (see styles.md), and
change the tokens until the direction is true of the style file before any scene exists.

## Colour

Colour carries meaning; decoration is what is left when it does not.

- **Roles, not colours.** A frame has a ground (most of it), ink (text and lines), one
  accent (the thing to look at), and, only where the story compares, a before/after pair.
  Everything else is a tint or shade of those, made in the style file.
- **One accent per frame.** About 60% ground, 30% ink and surfaces, 10% accent. The accent
  lands on the single most important thing: the figure, the selected control, the last
  word of the headline.
- **Same thing, same colour, all film long.** If revenue is green in scene 2 it is green in
  scene 9. A colour that changes meaning between scenes makes the viewer re-learn the key.
- **Categories only when compared.** A colour per item is right in a chart comparing those
  items, and then at most four, muted, with the one under discussion in the accent. A list
  of stats is not a chart: give the numbers one colour and let size and order rank them.
- **A ground is flat or one hue.** A gradient or glow stays inside one hue family (a
  colour and its darker or lighter self). Two or three hues of glow behind a scene is the
  first thing people recognise as generated.
- **Surfaces are solid.** A card is a step lighter or darker than the ground. Frosted
  glass, blur behind a panel and glowing borders are effects with no subject.
- **Contrast is measured.** Text at least 4.5:1 on its background, large display type at
  least 3:1. `npx gertie theme` reports it for a style; `npm run shots` reports it per frame.
- **Brand colours are inputs, not a palette.** A brand with six colours still gets one
  accent per frame. Use the rest as the accent of a chapter, never all in one frame.

## Type

- **Two families.** A display face and a text face, or one family in two weights. Mono only
  where the subject is code or figures that must align.
- **One scale.** Sizes come from `tokens.type`; a frame uses three of them at most.
- **Tracking follows size.** Large display type is set at its natural spacing or slightly
  tight (down to about −0.03em). Tighter makes letters touch; a heavy condensed face at
  −0.07em is the signature of a template. Spaced capitals (0.12–0.3em) are for a short
  label of two or three words, once per frame, not for dates, sentences or headlines.
- **Short lines, no orphans.** A headline is five to seven words on one or two lines. A
  label that wraps where its neighbours do not is rewritten shorter, not left ragged.
- **Figures are tabular** wherever numbers change or stack, so they do not shift.

## Layout

- **One focal point.** Squint at the frame: one region should win. If three things are
  equally loud, two of them get quieter.
- **A grid, with equal outer margins.** Things that look like a column share a left edge;
  things that look like a row share a baseline. Asymmetry is placed inside the grid, never
  by leaving one margin wider by accident.
- **Space is part of the design.** Fill an empty area with scale (make the main thing
  bigger), not with another ornament.
- **Tilt is a camera move, not a style.** A tilted card is allowed when the camera is
  moving around it in depth. A card tilted on a flat frame for no reason looks pasted.
- **Show the thing, not a card about the thing.** A product is shown as its interface, a
  number as a figure in context (a bar, a before/after, a count-up), a team as its people
  or its work. A box with a label inside is the last resort.

## Numbers

- **Each number earns its frame.** It has a unit, a comparison (vs last year, vs target,
  before/after) and a plain label: "Assigned in 9 s, down from 75 min" says more than
  "504× faster assignment".
- **Four figures per frame at most**, one of them the hero. A wall of six stats is a
  spreadsheet; split it across scenes, one or two at a time, with room to land.
- **Draw comparisons at the same scale.** Two bars of the same quantity share an axis.

## The generated look, and what to do instead

| Pattern | Instead |
|---|---|
| Every stat in its own bright pill (pink, lime, orange, blue) | One colour for all figures; the hero in the accent; rank by size and order |
| Two or three coloured glows or a rainbow gradient behind the scene | A flat ground, or one glow in the accent's own hue at low strength |
| Frosted-glass card, glowing border | A solid surface one step off the ground; a hairline only if the style has one |
| Heavy condensed headline tracked so tight letters touch | The style's display face at natural spacing; size, not squeezing, gives weight |
| Spaced capitals on the kicker, the date and the footer | One short spaced label per frame at most; dates in the headline or plain text |
| Card tilted a few degrees on a flat frame | Straight, or tilted only inside a camera move with depth |
| Grey footer text on near-black | Measured contrast; if it is not worth reading, cut it |
| Every element fades up the same way at the same speed | Reading order, varied stagger, one element that moves differently on purpose |
| Purple-to-blue, cyan-on-black, by default | Colours from the subject's world or the user's brand, chosen in the direction |
| Emoji or generic icons as decoration | The subject's real objects, or nothing |
| A thank-you card that lists the next projects in small grey text | One line, large, or a second card |

## The check

`npm run shots` runs a taste check on every frame. It names too many loud colours,
multi-colour glows, frosted glass, wide-spaced or crushed type, and faint text, with the
text it found. Each note is fixed, or, when the pattern is the point (a palette swatch, a
showcase of styles), the part is marked `data-taste-skip` and the reason is said in one
line to the user. Passing the check proves none of these patterns is present. It does not
prove the frame is good: that is still judged by eye against this page.
