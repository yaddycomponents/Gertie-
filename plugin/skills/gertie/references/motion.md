# Motion and pacing

What moves and why is in [principles.md](principles.md); this file holds the numbers.

## The rules that hold across every style

- **One easing curve for entrances** — `ease.out`, `[0.22, 1, 0.36, 1]`. Use linear only for
  things that loop, and `ease.fall` only for a landing. Mixed curves are what make a deck feel assembled instead of directed.
- **Slow in, fast out.** Entrances take 0.5–0.9 s; anything leaving takes about 0.2 s.
- **One lead lands; the rest arrive quietly.** `land` and `windUp` are for the lead only.
- **Animate position, opacity and scale.** Add path drawing for lines. Skip blur, skew and
  3D rotation: they cost legibility and compress badly.
- **Sequence with delay.** Elements arrive in reading order, the caption last.
- **Hold.** After the last element settles, leave 2.5–4 s on a content scene. A number held
  under 2 s reads as a glitch; a summary card needs 5 s or more.
- **One loud element per scene.** One accent, one thing moving for attention.

## Two ways to move

**Presets** (`fadeUp`, `maskReveal`, `popIn`…) animate an element once, from the moment the
scene appears. Use them for entrances. **The scene clock** (`useTime`, in
[kits.md](kits.md)) drives anything that has to be in step with something else: a pointer
and the button it presses, a hero and the block it hits, a camera and its subject. When two
things must meet on the same frame, put both on the clock.

## Timing reference

| Thing | Value |
|---|---|
| Standard entrance | 0.5–0.8 s, rise of 10–20px |
| Headline mask reveal | 0.85 s |
| Line or border drawing | 0.5–1.1 s |
| Count-up | 1.2–1.6 s, ease-out, tabular figures |
| Pop | spring, stiffness 260, damping 20 |
| Gentle settle | spring, stiffness 90, damping 18 |
| Stagger, dense list or code lines | 0.07 s |
| Stagger, rows and cards | 0.12–0.3 s |
| Stagger, big blocks | 0.45–0.8 s |
| Scene swap | 0.55 s |
| Typed prose / short prompt | 42 / 95 characters a second |
| Idle bob on an object | ±8–12px over 5–6 s |

## Setting a scene's duration

`dur` = the moment the last element finishes (its delay plus its duration) + reading time.
Reading time is about 1.5 s for a headline-only scene and 2.5–4 s when there is a table,
diagram or number to take in. Narrated decks: a scene holds its narration at about 2.2
words a second plus a 1 s breath.

## A card, beat by beat

Anticipation about 1 s → reveal about 0.5 s → hold at least 2.5 s → exit about 0.4 s.

## To music

Author in beats when there is a track: `beat = 60 / bpm` seconds, and give every scene a
whole number of beats. At 60 fps, tempos that divide evenly include 90, 100, 120, 144 and 150 bpm.
Land cuts and big reveals on the beat; hold entrances until the scene has arrived.

## For a live presenter

- Start paused, so the speaker can open the deck and talk.
- Let → and ← move between scenes and reserve ↓ and ↑ for stepping beats inside one.
- A reference slide may carry full detail when it is revealed one item at a time under the
  presenter's control.

## Tried and rejected

These were each built, watched and thrown away. Skip straight past them.

- **Too much data.** A twelve-scene deck of tables, stats and a glossary. Few scenes, little
  text and one visual idea each did better. Do not port a whole document into slides.
- **A chart where the winner would do.** Show the one result, not twelve bars.
- **Typing long text character by character.** Fine for a prompt, tedious for a document.
- **Long cursor glides.** Movement with no reading value; they took the biggest cut.
- **A strip that steps from picture to picture.** A film strip, a ticker or a row of photos
  looks jerky however fast the steps are. One steady speed from start to stop, a short brake
  at the end, and a little blur along the way it moves.
- **Idle time.** One cut had 50 of 91 seconds with nothing happening. Halve the holds
  before adding scenes.
- **A transition effect on every cut.** Kept for one moment only; everywhere else it was
  noise.
- **Entrances starting during the scene change.** They are missed. Start them once the
  scene has landed.
- **Scattered decoration.** Stickers beside headlines and multi-object collages read as
  random. One object, centred, tinted to the page — or none.
- **Multicolour confetti and spinning rings.** A single hue reads as designed.
- **A run of near-identical cards.** Replaced by one featured card and a list.
- **Shrinking the font to fit.** Shorten the copy.
- **Thin outline type and thin saturated red.** Both shimmer or smear after compression.
- **Random values at render time.** Use a fixed formula or seed so every render matches.
