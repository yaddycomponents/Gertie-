# How Gertie moves

Frank Thomas and Ollie Johnston set down twelve principles of animation in *The Illusion of
Life* (1981). This is what each one means in a film made of type, screens, charts and 3D,
and what to use for it here. The timings are Gertie's own, chosen by eye; where a rule comes from a
paper, it says so.

## The house move: wind up, land, settle

Every scene has one **lead**: the word, number or object it exists for. The lead lands with
weight. Everything else arrives quietly, or reacts to the lead.

1. **Quiet things first.** Kicker, frame and labels come in with `fadeUp` or `maskReveal`.
2. **The lead lands.** `<Lead weight="heavy">` for type, `{...land({ delay, weight })}` for
   anything else. It gathers speed on the way down, gives a little on contact, and rests.
3. **Something feels it.** One neighbour takes `{...jolt({ delay: contact(LEAD) })}`, on the
   exact frame of contact.
4. **Then it is still.** Hold for the reading time.

```jsx
const LEAD = { delay: 1.4, weight: 'heavy', lift: 24 }

<motion.div {...jolt({ ...LEAD, delay: contact(LEAD) })}><MaskReveal …>Write the scene.</MaskReveal></motion.div>
<Lead {...LEAD}>Press record.</Lead>
```

`npm run shots` reports a scene where two things land. A scene with nothing worth landing
uses none; a film where every scene lands something has stopped meaning it. Aim for a
third to a half of the scenes.

### Weight

Weight decides timing, as it does in Lasseter's paper: heavier things speed up and slow
down more slowly, and prepare more visibly.

| `weight` | For | Falls for | Settles for |
|---|---|---|---|
| `light` | a chip, an icon, a label | 0.30 s | 0.24 s |
| `medium` | a card, a number, a picture | 0.40 s | 0.36 s |
| `heavy` | a title, a verdict, the product | 0.50 s | 0.52 s |

One object keeps one weight for the whole film. `lift` is how far it falls, in pixels: keep
it shorter than the clear space above, or the lead falls through the line over it.

## The twelve

| Principle | In a Gertie film | Use |
|---|---|---|
| **Squash and stretch** | Shows what a thing is made of. Keep the volume: wider means shorter. Small on type (3–7%), none on a screen, a photo or a logo, which are rigid | `land` |
| **Anticipation** | A small, quick move the other way before a big one. It tells the eye where to look, so use it on what is about to travel | `windUp` |
| **Staging** | One idea at a time. In a still frame the moving thing is seen; in a busy frame, the still one is. Hold everything else while the lead moves | one lead a scene |
| **Straight ahead, pose to pose** | Pose to pose: write the finished frame first, then the one it starts from. Straight ahead is for what grows by itself: typing, confetti, particles | finished frame, then presets; `useTime` for the rest |
| **Follow through, overlapping action** | Parts stop at different times, and the next thing starts before the last has ended. Nothing arrives as one block | `overlap(i)`, `jolt` |
| **Slow in, slow out** | Nothing starts or stops dead. Entrances use `ease.out`, travel between two places uses `ease.inOut`; only a fall gathers speed all the way | `ease.*` |
| **Arcs** | Things that move themselves travel in curves: a pointer, a hero, a card dealt on a table. A list item or a bar goes straight | `arcIn`, two `track`s with different easings |
| **Secondary action** | A smaller move caused by the main one, never competing with it: the line that jumps, the count that ticks as the card lands | `jolt`, a `Glyph` drawn after |
| **Timing** | The number of frames is the meaning. The same path in 0.2 s is a flick, in 0.8 s a decision. Change the time before you change the move | `weight`, `dur.*` |
| **Exaggeration** | Push the one thing the scene is about: its size, its pause, its contrast. Pushing everything flattens it, and pushing one detail alone looks like a mistake | size and hold before movement |
| **Solid drawing** | Things keep their size, light and place. The same object is the same object across a cut; a 3D camera respects what is in front of what | `Space`, `Plane depth` |
| **Appeal** | A frame people want to look at when it is paused: a clear shape, uneven balance rather than mirror symmetry, nothing spare | [design.md](design.md) |

## Sixty, and smooth

A film exports at 60 frames a second. When something fast leaves a gap between two frames,
the eye sees two objects instead of one moving; more frames narrow the gap but do not close
it (Chang and Ungar). So:

- **Fast things overlap themselves.** At 60 fps a move should cover less than the object's
  own length in each frame. A 200 px card may cross the frame in 0.2 s; a 20 px dot may not.
- **Move with `x`, `y`, `scale`, `rotate` and `opacity`.** Lint refuses `width`, `height`,
  `top`, `left`, `margin`, `filter` and `boxShadow` in an animation. A bar grows with
  `growX`; a shadow deepens by fading in a second layer.
- **Reveal with `clipPath`** when scaling would bend round corners or text.
- **`npm run smooth`** times every frame as a computer four times slower would see it.
  Watch the live deck once as well: it does not time the painting of blurs or 3D.

## Strictly on the theme

A scene names no colour, typeface or curve. Lint refuses hex and `rgb()` colours, font names
and curve arrays in `src/scenes/`, and random numbers or timers that would make a frame
differ between two exports. When the style lacks something, add it to the style file: the
film then stays one film, and a new style restyles all of it.

## Reading a filmstrip for motion

`npm run shots -- <id> 1.4,1.5,1.6,1.7,1.8,1.9,2.0,2.2` around the landing, then ask:

- Can you point at the lead in every frame?
- Is the gap between frames uneven, small where it starts and stops? Even gaps look mechanical.
- Does the neighbour move on the frame of contact, and less than the lead?
- Does anything pass through something it should not?
- Is the last third of the scene still?

## Sources

- Frank Thomas and Ollie Johnston, *The Illusion of Life* (1981): the twelve principles.
- John Lasseter, [Principles of Traditional Animation Applied to 3D Computer
  Animation](https://education.siggraph.org/static/HyperGraph/animation/character_animation/principles/prin_trad_anim.htm)
  (SIGGRAPH 1987): weight and timing, keeping volume, one idea at a time, secondary action
  staying secondary.
- Bay-Wei Chang and David Ungar, [Animation: From Cartoons to the User
  Interface](https://bibliography.selflanguage.org/_static/animation.pdf) (UIST 1993):
  the small contrary move, objects that react when hit, arcs, and the gap between frames.
