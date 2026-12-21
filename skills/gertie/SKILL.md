---
name: gertie
description: Build motion-graphic decks and short films in React with Gertie — slides, product-UI demos, game-style levels and 3D scenes, in a built-in or custom brand style, exported as mp4. Use when asked for a deck, slides, a presentation, a pitch, a recap, an explainer, a product demo video or a launch video — to start a project, write or restyle scenes, review them by screenshot, or export.
---

# Gertie

A Gertie project is a React app where each scene is a small component, every colour and
font comes from one style file, and the result plays live or records to mp4. A scene can be
a slide, a product screen, a game level or a 3D shot, and one film can mix them.

Work through the steps in order. Each ends on a check; move on when the check passes.

## 1. Find the project

A Gertie project has `src/scenes/index.js` and `src/themes/`. If the working folder is one,
read its `AGENTS.md` and continue.

Otherwise create one, then work inside it:

```bash
npx gertie init <folder> --style <id>
cd <folder> && npm install && npx playwright install chromium
```

Done when `npm run build` passes.

## 2. Agree the shape before building

Settle these with the user, asking only for what their request leaves open:

- **Audience and moment** — presented live by a speaker, or watched alone as a film?
- **The one line** — the single sentence a viewer should repeat afterwards.
- **Length and format** — default 45–90 s for a film, 6–12 scenes for a live deck;
  landscape unless it is for phones.
- **Source of facts** — where every number and name comes from.
- **Look** — a built-in style, or their own brand colours and fonts.
- **Assets** — anything of theirs to include: a logo, a model, a character, music.

Then choose:

- a **deck type** from [deck-types.md](references/deck-types.md);
- a **style** from [styles.md](references/styles.md), or make theirs (same file, "Your own
  style");
- the **medium** for each part of the story: slides, interface, world or 3D, from
  [kits.md](references/kits.md). Slides explain; an interface shows a product working; a
  world makes a recap playful; 3D gives one moment weight. Most films are mostly one
  medium with one or two scenes of another.

Say what you chose and why, in a line each. Done when you can state the audience, the one
line, the type, the style and the medium.

## 3. Write the beat sheet

List the scenes before writing code: `id`, medium, the one point it makes, seconds. Slide
archetypes and timings are in [scenes.md](references/scenes.md).

- One point per scene. A scene that needs two sentences to describe is two scenes.
- Every number traces to the user's source. Mark anything unverified and ask; leave a gap
  rather than invent a figure.
- Text is a kicker, a headline and at most one supporting line. Shape and motion carry the
  rest.

Show the beat sheet to the user when the film is longer than about eight scenes or the
subject is unfamiliar. Done when every scene has one point and every number has a source.

## 4. Build

Follow the project's `AGENTS.md` for the code rules, and read the example scene for the
medium before writing your own. Then use:

- [scenes.md](references/scenes.md) — layout and timing of each slide archetype;
- [kits.md](references/kits.md) — the interface, world, 3D and sound kits, the scene
  clock, formats and assets;
- [motion.md](references/motion.md) — pacing, holds and stagger;
- the chosen style's section in [styles.md](references/styles.md) — what makes it itself.

Replace the starter scenes with the user's film: `src/scenes/index.js` lists only their
scenes when you finish. Keep the starter scene files on disk as examples while you build,
then delete the ones the film does not use and bring `src/narration.json` in step (its
ids must exist; empty its `scenes` list for a film with no voice). When a scene needs something the base lacks, extend the base in
its own layer first — a token in the style file, a preset in `src/motion.js`, a part in
`src/components/` or `src/kits/` — then use it from the scene.

Done when `npm run lint` and `npm run build` pass.

## 5. Look, then fix

```bash
npm run shots                    # every scene, just before its time runs out → out/shots/sheet.jpg
npm run shots -- <id> 1,3,5,8    # one scene at several seconds → out/shots/<id>/sheet.jpg
```

Open the sheets and each image that looks off, and judge them against
[review.md](references/review.md). Fix what fails and shoot again. Every interface, level
and 3D scene gets a filmstrip: the report cannot see inside them.

Done when the command reports no problems **and** every scene passes the review list by
eye. A clean report with an unread sheet is not done.

## 6. Export

```bash
npm run record        # → deck.mp4 at the deck's format, with its sound
```

The recording plays in real time and adds one second after the last scene (`TAIL=0`
removes it). Pull three or four frames back out of the mp4 and look at them before
handing over.

Tell the user the file path, the running time, the style, and any asset whose licence asks
for credit. Say what you could not check: you have not heard the sound or watched it move.
Narration is optional: see Sound in [kits.md](references/kits.md).
