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

## Hierarchy

- **Grey first.** Lay the frame out as if it had no colour: size, weight, spacing and
  lightness set the order. If it does not read in grey, colour will not rescue it; add the
  accent last.
- **Weight and colour before size.** Rank text with a heavier weight and a stronger ink
  before making it bigger. If a headline only wins by being enormous, try a weight first.
- **Three inks.** Primary, secondary and tertiary text colours, as tokens. Supporting copy
  (units, dates, captions) takes the second, fine print the third. Quieten text by its ink
  or its size, never by a thinner weight; weights under 400 are for very large type only.
- **Quieten the rivals first.** When the hero does not stand out, dim what competes with it
  before pushing the hero louder.
- **A kicker is a label, not content.** Keep it small and let what is under it lead.
- **Values explain themselves.** Write "42 customers", not "Customers: 42". When a grid of
  figures needs labels, they are smaller and quieter than the figures. On a reference
  frame the viewer scans by label, so there the label takes the stronger ink.
- **Heavy shapes read louder than text.** A solid icon or a thick mark at text size gets a
  softer colour; a hairline too faint to see gets thicker, not darker.
- **Colour never works alone.** Up/down, good/bad and before/after also carry an arrow, a
  sign, a position or a word, and chart series differ in lightness as well as hue, so they
  survive colour blindness and video compression.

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
- **A ground is flat or one hue.** A gradient or glow stays inside one hue family: a
  colour and its darker or lighter self, its hues within about 30° of each other. Two or three hues of glow behind a scene is the
  first thing people recognise as generated.
- **Surfaces are solid.** A card is a step lighter or darker than the ground. Frosted
  glass, blur behind a panel and glowing borders are effects with no subject.
- **Contrast is measured.** Text at least 4.5:1 on its background, large display type at
  least 3:1. `npx gertie theme` reports it for a style; `npm run shots` reports it per frame.
- **Quiet text on colour takes the colour's hue.** On a coloured ground, secondary text is
  that hue, lighter or darker. Grey text on colour, or white at reduced opacity, looks
  washed out and disabled (the taste check reports both).
- **Flip a block that shouts.** When light text on a colour needs a very dark fill to pass
  contrast and that block now steals the frame, use dark text in that hue on a pale tint
  of it instead.
- **No pure black by default.** The darkest ink is a very dark, slightly tinted grey. When the
  user asks for plain black with white text, give them exactly that: one accent in one place,
  and nothing glowing behind the words.
- **Shades are made once, in the style.** Ramps of about nine shades per colour, greys
  tinted warm or cool on purpose: see [craft.md](craft.md), "Colour ramps".
- **Brand colours are inputs, not a palette.** A brand with six colours still gets one
  accent per frame. Use the rest as the accent of a chapter, never all in one frame.

## Type

- **Two families.** A display face and a text face, or one family in two weights. Mono only
  where the subject is code or figures that must align.
- **One scale.** Sizes come from `tokens.type`; a frame uses three of them at most (the
  taste check reports more than four large sizes). Neighbouring steps differ by about 25%
  or more, in whole pixels; never use relative units inside relative units.
- **Line length and line height.** A paragraph or quote holds about 45–75 characters a line,
  however wide the frame. Line height is about 1.5 for small text, up to about 2 for long
  lines, and 1–1.1 for display lines.
- **Baselines, not centres.** A big figure and its unit, or a title and its tag, share a
  baseline.
- **Left-align anything longer than two or three lines.** Centre only headlines and short
  blocks; a centred block that runs long is rewritten shorter.
- **Tracking follows size.** Large display type is set at its natural spacing or slightly
  tight (down to about −0.03em). Tighter makes letters touch; a heavy condensed face at
  −0.07em is the signature of a template. Spaced capitals (0.12–0.3em) are for a short
  label of two or three words, once per frame, not for dates, sentences or headlines.
- **Short lines, no orphans.** A headline is five to seven words on one or two lines. A
  label that wraps where its neighbours do not is rewritten shorter, not left ragged.
- **Figures are tabular** wherever numbers change or stack, so they do not shift; in a
  column of figures, right-align them so the decimals line up.
- **Personality is chosen together.** Font, palette, corner radius and wording set the tone
  as a group: a serif reads classic, a rounded sans playful, a neutral sans lets the
  content speak; square corners read formal, large radii friendly. One radius family per
  film, never square and round in the same frame.

## Layout

- **One focal point.** Squint at the frame: one region should win. If three things are
  equally loud, two of them get quieter.
- **A grid, with equal outer margins.** Things that look like a column share a left edge;
  things that look like a row share a baseline. Asymmetry is placed inside the grid, never
  by leaving one margin wider by accident.
- **Start with too much space** and take it away until the frame feels right, rather than
  adding space until things stop touching.
- **Space from a scale.** Gaps and sizes come from a fixed set whose steps differ by about
  25% or more. To choose, try a step and compare it with the steps either side; never
  fine-tune between two close values.
- **Words sit beside their picture.** A name is about 70 px from the picture it names, and
  nothing comes between them, least of all a preview of the next one. Centre the pair in the
  frame rather than pushing its halves to the edges.
- **Groups by distance.** The space around a group is clearly larger than the space inside
  it: label to value, heading to text, item to item. Equal gaps make grouping ambiguous.
- **A block is as wide as its content needs.** Do not stretch text or a chart to fill 1920
  pixels; use the room for a second column, or leave it empty. Larger parts get more
  generous padding, smaller ones tighter; nothing is scaled in proportion.
- **Separate with space before lines.** Spacing first, then a slight difference in fill,
  then a soft shadow; a border only when all three fail.
- **Space is part of the design.** Fill an empty area with scale (make the main thing
  bigger), not with another ornament. One quiet device per frame at most: an accent rule
  under a headline, a strip along a card's edge, a low-contrast pattern along one side.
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
- **A ranking shows its rank.** A top five is not five equal boxes in a row. Tell it over
  time (count down from five, number one alone and largest), or give it a hierarchy in one
  frame (number one at twice the size, two to five as a quiet list beside it). Equal cards
  say the order does not matter.

## Texture and graphics

- **Texture is quieter than content.** A pattern, shader or swirl sits at low contrast
  behind the content, never at full strength under text or cards.
- **A few things, near the paper.** One or two objects carry a moment; a furnished set, or a
  large dark panel on a pale page, takes the eye from them. Give boards, cards and props a
  tint of the ground, and keep the strong colour for the pictures.
- **A clip has no dark rim.** Rounded corners and a soft shadow lift it off the page; a
  black edge makes it a television. Clips of one shape keep one size through the film,
  also when the words say "large": filling the frame pushes everything else out.
- **A row of pictures matches.** Every picture fills its card. One with a mat or a border
  among full ones looks like a mistake. When a crop is too tight, extend a plain or blurred
  edge of the picture instead of framing it, and never by redrawing a person.
- **An effect has its places.** Asked for more colour or movement, add a touch in one place. A
  background that worked for one scene is noise behind all of them.
- **One hue for every graphic in a frame,** 3D models, shaders and canvases included: shades
  of the accent or the ground, from the style. A different loud texture on every card is
  noise, not variety; vary the content instead. The taste check counts the hues inside
  canvas and SVG graphics too.

Depth and shadows, text over photos and screenshots, recreated product screens, and
finishing touches are in [craft.md](craft.md).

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
