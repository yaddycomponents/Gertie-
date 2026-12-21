# Craft: shades, depth, images and recreated screens

The detail behind [design.md](design.md), read when a scene needs it: making a style's
shades, giving a frame depth, putting text over a picture, or recreating a product screen.

## Colour ramps

A style needs shades, not five swatches: about nine per colour (100 lightest to 900
darkest) and eight to ten greys. They are what tints, surfaces and quiet text are made
from; one accent per frame still holds for what is on screen.

- **Build each ramp from the middle.** Pick the middle shade first, one that works as a
  solid fill behind white text. Then the darkest (it must work as text) and the lightest
  (a tinted background). Fill the midpoints, then the gaps, adjust by eye, and freeze the
  ramp in the style file. Never make shades on the fly by lightening or darkening.
- **Keep saturation up at the ends.** Shades far from mid-lightness need more saturation,
  or the light ones look washed out and the dark ones muddy.
- **Turn the hue a little as you go.** Lightening a colour moves its hue up to 20–30°
  toward the nearest of yellow, cyan or magenta; darkening moves it toward red, green or
  blue. A yellow darkens toward orange, never toward brown.
- **Greys have a temperature.** Tint every grey the same way: a little blue for cool, a
  little yellow or orange for warm, a touch more at the light and dark ends.
- **Bright beats light for quiet text on a dark colour.** When secondary text on a dark
  coloured panel cannot reach contrast without turning almost white, move its hue toward a
  bright one (cyan, magenta or yellow) instead.
- **Semantic colours are their own ramps, used rarely:** red for a problem, amber for a
  warning, green for a gain. A "new" highlight appears once per film at most.

## Depth

- **Light comes from above.** A raised surface has a top edge slightly lighter than its
  face and a short, sharp shadow beneath; a sunken one has a shadow just inside its top
  edge and a lighter bottom edge. Pick the light edge colour by hand; white laid over the
  surface drains its colour.
- **Five elevations, chosen by meaning.** Decide where each surface sits, and take its
  shadow from a fixed set: small and tight for barely lifted (a button, a row), medium for
  floating (a menu), large and soft for what demands attention (a dialog, the hero card a
  camera pushes into).
- **Two-layer shadows.** A large, soft, offset shadow from the main light, plus a tight,
  darker contact shadow barely offset. The higher the surface, the fainter the contact
  shadow, until it is nearly gone.
- **Flat styles still have depth.** Lighter than the ground reads closer, darker reads
  recessed; a short shadow with no blur works too.
- **Overlap to layer.** A card can straddle the line between two grounds, or stand taller
  than the band behind it. Overlapping pictures get a thin border in the ground colour so
  their edges do not fight.
- **Depth is a cue, not a render.** When a surface starts to look photoreal or busy, pull
  it back.

## Text over pictures

- **Even the picture out before writing on it:** a dark overlay under light text or a light
  one under dark text; or lower the picture's contrast and restore its brightness; or a
  duotone (lower contrast, desaturate, multiply a fill in the style's accent or ground hue).
- **A soft halo keeps more of the picture:** a large blur behind the text with no offset,
  at low strength, plus a smaller cut in contrast.
- **Pictures sit in fixed frames, cropped to fill.** An image whose edges match the ground
  gets a faint inner shadow or a semi-transparent inner border, never a hard outline.
- **Icons and logos at their own size.** A small icon blown up looks clumsy; keep it near
  its drawn size inside a tinted shape. A detailed logo shrunk down turns to mush; use a
  simpler version.

## Recreated product screens

- **Readable or simplified, never shrunk.** Do not scale a screen down until its text is
  unreadable. Crop to the part that matters, lay it out again at a smaller size, or draw a
  simplified version with small text as grey bars.
- **Only what the story uses.** Show the controls the scene shows working; no unused tabs,
  filters or menus.
- **One primary action.** Exactly one solid, high-contrast button; secondary actions are
  outlined or softly filled, tertiary ones look like plain text. A destructive action is
  loud only when it is the main action of that moment.
- **Parts sized by content.** A sidebar and a list keep their natural widths and the main
  pane takes the rest; nothing is sized by grid percentages.
- **Density on purpose.** A packed dashboard can look real; decide that for the frame.
- **Match the real product first.** In a recreation, its own components win. In invented
  interfaces and slides, standard parts are open to redesign: a table cell can hold two
  related fields with their own hierarchy, a list of options can become cards.

## Finishing touches

- **Upgrade before adding.** Turn bullets into icons that fit the subject, promote a quote's
  marks into a large accent graphic, colour the selected state of a control in the brand
  colour.
- **One quiet device per frame** when a surface needs life: an accent strip on a card's
  edge, a rule under a headline, a low-contrast pattern along one side, or a change of
  ground between sections. Never several at once (design.md, Layout).
