# One continuous shot

A film with no cuts: every card is one object from the first frame to the last. It waits in a
drifting grid of pictures, comes forward to be shown, and goes back into the grid as the next
ones come out. Worked out on a top-ten film in December 2026, through a dozen rounds with the
person it was for.

Use it for a ranking, a year in pictures, a catalogue: many items of one kind, with real
pictures. Do not use it for an argument or a product demo, where a cut is clearer.

## The hand-over

1. The words leave first, so the picture is alone.
2. The grid comes up behind it with one empty place.
3. The card shrinks into that place while the grid keeps drifting.
4. A beat with everything in place.
5. The next group comes forward out of the same grid, and the grid goes dark.

Pictures travel; they never dissolve. Words may rise in and out from behind an edge, and a
list fades as one block. Sliding a whole list in from the side looks loose.

## How to build it

- **One scene, one clock.** The film is one entry in `scenes`, driven by `useTime()`. Keep it
  in `src/film/`: the grid's sums, the cards' poses, the card, the words.
- **A pose is a function of time:** `{ x, y, w, turn, light, z }`. A card has a list of moves,
  `[when, pose, seconds]`, and its place now is the last pose blended into the next. The place
  in the grid is a pose like any other, so a card lands in a grid that is still moving.
- **The grid's arithmetic lives in one function** used by both the grid and the cards. If a
  component draws the grid, it must take the time from outside.
- **Several entries can share the film's clock.** A long film in one scene is recorded by one
  browser. Cut it into a few entries that draw the same component from different seconds
  (`cut: true`), and several browsers record it at once.
- **Change which cards have gaps only while the grid is dark.**
- **Dim with `brightness`, not opacity.** A see-through card shows the grid through itself. (A
  `filter` worked out from `t` is fine; lint refuses only an animated one.)
- **A speed dial.** Write beats in the film's own seconds and multiply the clock by one
  number. Then "a little faster" is one edit.

## What went wrong, and the rule

| It looked | Because | Rule |
|---|---|---|
| Collapsed: cards piled up between two groups | One group was leaving while the last was still landing, in a bright grid | One group lands before the next leaves. The grid is brightest when all are in, dim while they move |
| Cards crossed | Their gaps were in a different order from their places on screen | Gaps keep the group's left-to-right order |
| Flat, all from one line | The gaps were side by side in one row | Spread a group over different rows, the cut-off top and bottom ones too |
| A small card sat on the big one | It dropped to its resting layer when its move ended, before its neighbour's did | A moving card keeps the higher of its two layers, and layers hold for the whole group |
| The countdown gave itself away | Numbers were readable in the grid | In the grid a card is only a picture; its number and name arrive as it comes out |
| Junk, and too fast | The wall of pictures ran behind everything | The grid shows only at hand-overs. Between them the ground is plain |

Rows drift in opposite directions, so gaps chosen for the way out can cross on the way back.
Mark each group `data-group="<name>"` and run `npm run collide` after every change to a gap or
a time.

## Numbers that felt right

Landscape, 1920×1080, at normal speed:

| Thing | Value |
|---|---|
| A card's trip in or out of the grid | about 1.1 s, `easing.inOut` |
| Stagger inside a group | 0.07–0.1 s |
| Grid drift | about 55 px a second, neighbouring rows opposite |
| Grid brightness | 40% at a hand-over, under 10% behind a group, 0 otherwise |
| Grid tilt | 8° |
| Ten films, two groups of four, one ending | about 40 s. 60 s dragged; a crowded 30 s was too fast |

Look at every hand-over on a strip of frames about 0.4 s apart, not only at the moments when
a card is standing still.
