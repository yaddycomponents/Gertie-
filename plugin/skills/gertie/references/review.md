# Reviewing the shots

`npm run shots` proves the deck fits the frame and throws no errors. It cannot tell whether
the deck is good. Read `out/shots/sheet.jpg` for the whole, then open single scenes at full
size for anything that needs a closer look. Each shot is taken 0.3 s before the scene's
time runs out, so it shows what the viewer has when the scene ends.

For a scene that moves through time — an interface, a level, a 3D shot — one final frame
says little. Shoot a filmstrip and read it left to right as the story:

```bash
npm run shots -- <id> 1,3,5,8,11    # → out/shots/<id>/sheet.jpg
```

The deck's sheet stays in `out/shots/sheet.jpg`; each scene's filmstrip has its own
folder, replaced when that scene is shot again.

The command's report checks slides only. It cannot see inside a level or a 3D scene,
which are allowed to run past the frame, so a card cut by the edge or sitting under the
counter is reported as a pass. Those scenes are judged by eye, every time.

## On the sheet — the deck as a whole

- **Rhythm:** backgrounds alternate with intent. Chapter cards break up runs of content
  scenes; no four scenes in a row look the same.
- **One identity:** every scene uses the same fonts, the same corner radius, the same
  kicker-headline-figure-caption skeleton.
- **Colour meaning holds:** "before" and "after" are the same two colours in every scene.
- **Arc:** reading only the headlines in order tells the story.

## The taste check

The report's `taste:` notes name the patterns in [design.md](design.md): too many loud
colours, a multi-colour glow, frosted glass, wide-spaced or crushed type, faint text. Fix
them first; they are the difference between a frame that looks designed and one that
looks generated. Mark a part `data-taste-skip` only when the pattern is its subject (a
palette swatch, a showcase of styles), and say so to the user.

## Across the cut

- **Scenes connect:** most changes are cuts, ideally on movement or on a matching shape
  ([editing.md](editing.md)). Transitions repeat their meaning; none is used for variety.
- **Lengths vary:** no three neighbouring scenes hold for the same time.
- **Layouts vary:** no two neighbouring scenes share a layout (two centred big numbers in a
  row, two lists in a row).
- **Sound only if chosen:** no effect or music the treatment does not list.

## On each scene

- **Finished:** nothing is missing or half-faded. A missing element means its animation ends
  after `dur`; raise `dur` or bring the delays in.
- **One point:** you can say what the scene is for in one short sentence.
- **One accent:** a single region draws the eye.
- **One lead:** one thing lands, and its filmstrip passes the questions at the end of
  [principles.md](principles.md).
- **Text is short:** a kicker, a headline, at most one supporting line. No line wraps that
  was meant to sit on one line.
- **Readable from the back of a room:** the smallest text that matters is at least about
  16px on the 1080p frame, and has contrast against its background.
- **Balanced:** the composition sits in the central 70% of the frame, with no empty region
  larger than about a third of it and nothing touching an edge.
- **Aligned:** things that look like a row are on one baseline; repeated items have equal
  gaps.
- **Numbers are honest:** each one matches the source, units are stated, and before/after
  pairs are drawn at the same scale.

## On a filmstrip — interface, world and 3D scenes

- **Every frame has a subject:** at each sampled second something specific is happening,
  and the eye knows where to go.
- **Cause meets effect:** the pointer is on the control when it changes; the hero's head is
  on the block when the card appears.
- **Nothing collides:** captions clear the action, and a card or headline does not cross a
  character, a flag or an object.
- **Hand-overs are looked at.** Most faults sit where one group leaves and the next arrives:
  shoot those seconds 0.4 s apart. `npm run collide` checks every frame between them.
- **Nothing blinks.** Record, then run `npm run flash`: it reads every frame and reports any
  part of the picture that goes and comes back within 0.1 s. Look at the strip it saves
  for each; a flash can be meant.
- **Labels miss the picture's own title.** A tab or caption never covers lettering or a face.
- **Nothing leaves the frame** that the viewer needs: a pop-up card is fully visible.
- **No dead stretch:** two neighbouring frames that look the same mean a hold to shorten.
- **3D reads at a glance:** the subject fills about half the frame, is lit on the side
  facing the camera, and keeps clear of the headline and labels.

## Fixing what fails

| Symptom | Fix |
|---|---|
| Element missing in the shot | animation ends after `dur` — raise `dur` or tighten delays |
| "overflows the frame" in the report | shorten the copy, or use the next size down in `tokens.type` |
| Headline wraps to an orphan word | shorten it; a headline is five to seven words |
| Scene looks empty | enlarge the figure, or merge it into the previous scene |
| Scene looks crowded | split it in two, or cut rows — four to six is the ceiling |
| Colours feel random | return every colour to a token and its meaning |
| `taste:` too many loud colours | one accent; all figures one colour; rank by size ([design.md](design.md)) |
| `taste:` multi-colour glow | one hue at low strength, or a flat ground |
| `taste:` frosted-glass panel | a solid surface one step off the ground |
| `taste:` wide-spaced or crushed text | natural spacing; spaced capitals only on one short label |
| `taste:` text too faint | raise contrast with a token override, or cut the text |
| Looks fine but feels generic | add the style's own devices from `styles.md` |
| Cards cover each other on the way | give their places the same left-to-right order, let one group land before the next leaves ([continuous.md](continuous.md)) |
| A picture blinks while it changes size | its canvas was wiped by a new `width` or `height`: draw again on every change of size, or scale it with CSS |
| Name far from its picture | about 70 px apart, the pair centred ([design.md](design.md)) |
| Pointer misses its target | shoot the click second, read the target's position off the image, convert it (× Surface width / 1920, then − (64, 60) inside an `AppShell`), correct the path |
| A passing strip or row looks jerky | it moves in steps: one steady speed, a short brake at the end, and blur along the way it moves ([motion.md](motion.md)) |
| Card or text cut off in a world | lower the block, shrink the card, or widen `view` |
| 3D subject too near the text | move the camera back or lower the `look` point |
| Everything in a kit scene is small | reduce the Surface `width` or the world `view` to zoom in |

Re-shoot one scene with `npm run shots -- <id>` while fixing it, and the whole deck once
more before export.
