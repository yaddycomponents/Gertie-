---
name: gertie
description: Plan and build motion-graphic decks and short films in React with Gertie — slides, product-UI demos, game-style levels and 3D scenes, in a built-in or custom brand style, exported as mp4. Use when asked for a deck, slides, a presentation, a pitch, a recap, an explainer, a product demo video or a launch video — to shape the idea with the user, research it, start a project, write or restyle scenes, review them by screenshot, or export.
---

# Gertie

A Gertie project is a React app where each scene is a small component, every colour and
font comes from one style file, and the result plays live or records to mp4. A scene can be
a slide, a product screen, a game level or a 3D shot, and one film can mix them.

Work through the steps in order. Each ends on a check; move on when the check passes.

Steps 1–3 are a conversation: no scene or code is written until the user has approved
the treatment (creating the project early only to hold the reference board is fine), even when the folder is already a fresh starter project. The exception is
a change to a film the user has already made (fix a scene, restyle, re-record): go straight to the project (step 4) and the step the change needs. If the
user says to skip the questions, state your assumptions in a few lines and carry on.

## 1. Talk first

Keep every message short ([brief.md](references/brief.md), "How to talk"). When the user
sends references (images, a design file, a video), they are the spec: absorb them first
([research.md](references/research.md), "When the user sends references"). Get the idea
in the user's words, play it back in one sentence, and collect what they
already have: product links or screenshots, brand files, facts, assets, references. Then
ask what their request leaves open, in rounds of at most four questions with options and a
recommendation. What to ask, and in what order, is in [brief.md](references/brief.md).

Done when you know the purpose, the audience and the moment, and have their material or
know it does not exist.

## 2. Research

Before proposing anything, look: the product itself (its real screens and words), a
reference board of twelve to twenty frames from three to five references taken apart beat
by beat ([research.md](references/research.md)), and a source for every fact. Show the
board.

Done when the user has seen the board, each beat you will propose names the device it
borrows and from where, and each fact has a source.

## 3. Propose the treatment

Choose:

- a **deck type** from [deck-types.md](references/deck-types.md);
- a **style** from [styles.md](references/styles.md), or make theirs (same file, "Your own
  style");
- the **medium** for each part of the story: slides, interface, world or 3D, from
  [kits.md](references/kits.md). Slides explain; an interface shows a product working; a
  world makes a recap playful; 3D gives one moment weight. Most films are mostly one
  medium with one or two scenes of another.

Write the **direction**: one sentence naming the look and where it comes from, the
subject's own world or a reference the user chose ([design.md](references/design.md)). Then
write the treatment in [brief.md](references/brief.md): purpose, audience, one line,
format, direction, edit, medium, sound, five to eight beats, what you still need, what is
unconfirmed. Describe the first three seconds; the purpose lands there. Sound is in the
film only if the user chose it.

Done when the user approves the treatment. Their changes go back into it before you build.

## 4. Find the project

A Gertie project has `src/scenes/index.js` and `src/themes/`. If the working folder is one,
read its `AGENTS.md` and continue.

Otherwise create one, then work inside it:

```bash
npx gertie init <folder> --style <id>
cd <folder> && npm install && npx playwright install chromium
```

Done when `npm run build` passes.

## 5. Run a look test

Before building the film, build its two most different beats (usually a big number and a
list) with real words and figures: in the look the reference fixes, or in two or three
candidate looks when it is open. Shoot them, fix what the taste check finds, and show the
user the sheet ([brief.md](references/brief.md), "The look test"). Set the style file until
the chosen look is right; every later scene inherits it.

Done when the user picks a look. Show an image at every later decision point too
([brief.md](references/brief.md), "Showing work").

## 6. Write the beat sheet

Expand the treatment's beats into scenes: `id`, medium, the one point it makes, seconds. Slide
archetypes and timings are in [scenes.md](references/scenes.md).

- One point per scene. A scene that needs two sentences to describe is two scenes.
- Every number traces to the user's source. Mark anything unverified and ask; leave a gap
  rather than invent a figure.
- Text is a kicker, a headline and at most one supporting line. Shape and motion carry the
  rest.

Show the beat sheet to the user when it departs from the treatment or the film runs past
about eight scenes. Done when every scene has one point and every number has a source.

## 7. Build

Follow the project's `AGENTS.md` for the code rules, and read the example scene for the
medium before writing your own. Then use:

- [scenes.md](references/scenes.md) — layout and timing of each slide archetype;
- [kits.md](references/kits.md) — the interface, world, 3D and sound kits, the scene
  clock, formats and assets;
- [principles.md](references/principles.md) — how Gertie moves: one lead a scene that winds
  up, lands and settles, and the twelve principles behind it. Name each scene's lead before
  writing it;
- [motion.md](references/motion.md) — pacing, holds and stagger;
- [react-bits.md](references/react-bits.md) — when no kit has the background or text effect a
  beat needs: what to suggest from React Bits, its licence, and how to add it;
- [design.md](references/design.md) — hierarchy, colour, type, layout, numbers, and the
  generated look to avoid; [craft.md](references/craft.md) for shades, depth, text over
  pictures and recreated product screens;
- [editing.md](references/editing.md) — cuts, transitions, structure and sound;
- [continuous.md](references/continuous.md) — a film with no cuts, where cards travel in and
  out of a moving grid: for a ranking or a year in pictures;
- [voice.md](references/voice.md) — a film on the user's own recording: scene times, breaths and
  subtitles. Read it before the beat sheet, because the recording sets the lengths;
- the chosen style's section in [styles.md](references/styles.md) — what makes it itself.

Replace the starter scenes with the user's film: `src/scenes/index.js` lists only their
scenes when you finish. Keep the starter scene files on disk as examples while you build,
then delete the ones the film does not use and bring `src/narration.json` in step (its
ids must exist; empty its `scenes` list for a film with no voice). When a scene needs something the base lacks, extend the base in
its own layer first — a token in the style file, a preset in `src/motion.js`, a part in
`src/components/` or `src/kits/` — then use it from the scene.

Lint holds scenes to the theme, the clock and smooth properties. Fix what it names in the
style file or a preset; do not switch a rule off.

Done when `npm run lint` and `npm run build` pass.

## 8. Look, then fix

```bash
npm run shots                    # every scene, just before its time runs out → out/shots/sheet.jpg
npm run shots -- <id> 1,3,5,8    # one scene at several seconds → out/shots/<id>/sheet.jpg
npm run look -- 1,2.5,40         # seconds of the whole film, on one sheet → out/look.jpg
```

The report includes the taste check: too many loud colours, multi-colour glows, frosted
glass, wide-spaced or crushed type, faint text. Fix each note as
[design.md](references/design.md) says. Then open the sheets and each image that looks off,
and judge them against [review.md](references/review.md). Fix what fails and shoot again. Every interface, level
and 3D scene gets a filmstrip: the report cannot see inside them.

Then run `npm run smooth`: every frame has to fit 1/60 s. When cards move as a group, mark
them `data-group` and run `npm run collide` too: collisions fall between the stills.

Done when the commands report no problems **and** every scene passes the review list by
eye. A clean report with an unread sheet is not done.

## 9. Export

```bash
npm run record        # → deck.mp4 at the deck's format, with its sound
```

The recording is stepped frame by frame, at 60 frames a second, and
adds one second after the last scene (`--tail 0` removes it). After a fix, re-export only
that scene to check it: `npm run record -- --scene <id> --out out/check.mp4`. Run
`npm run flash` on the recording: it finds a picture that blinks out for a frame, which no
still shows. Then pull three or four frames back out of the mp4 and look at them before
handing over.

For a cover or thumbnail, `npm run cover -- <id> <second>` draws one moment at twice the
film's size. Look at it 320 px wide as well: only the largest line is read at that size.
Offer the simplest cover first, one word or one object ([editing.md](references/editing.md)).

Tell the user the file path, the running time, the style, and any asset whose licence asks
for credit. Say what you could not check: you have not heard the sound or watched it move.
Sound, music and narration are optional and only in the film when the user chose them:
see [editing.md](references/editing.md) and Sound in [kits.md](references/kits.md).
