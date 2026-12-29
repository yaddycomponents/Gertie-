# Gertie project

A film or deck written as code. The ordered `scenes` array in `src/scenes/index.js` is the
whole thing; `Stage` plays it. A scene can be a slide, a product screen, a game level or a
3D shot.

A new film starts as a conversation, not code: follow the `gertie` skill in
`.claude/skills/gertie/`, which talks the idea through with the user, researches the product
and references, and gets a treatment approved before any scene is written. The skill also
holds the catalogs, recipes and pacing rules. This file holds the code rules.

## The layers

- **Style** — `src/theme.js` names the active file in `src/themes/`. That file owns every
  colour, font, type size, radius, duration and easing.
- **Presets** — `src/motion.js` owns entrance animations, as functions returning props to
  spread onto a `motion.*` element.
- **Parts** — `src/components/` (slides) and `src/kits/` (`ui.jsx` interface, `world.jsx` +
  `level.js` game level, `three.jsx` 3D, `depth.jsx` camera, tilt and before/after wipe).
- **Scenes** — `src/scenes/*.jsx` arrange the layers above.
- **Engine** — `src/engine/` (scene clock, frame, sound) and `src/deck.js` (format, frame rate, music).

## Writing a scene

- Take colours, fonts, font sizes, radii, easings and durations from `tokens`, `ease` and
  `dur`. When a value is missing, add the token to the style file first, then use it.
  Layout spacing is free.
- The root element fills the stage: `position: 'absolute', inset: 0`.
- Entrances come from presets: `<motion.div {...fadeUp({ delay: 0.5 })} />`, sequenced with
  `delay` in seconds. A new kind of move goes into `motion.js` first.
- One thing a scene is its lead, and only it uses `land` or `windUp` (`<Lead>` for type).
  `jolt({ delay: contact(LEAD) })` makes a neighbour react; `overlap(i)` staggers a group.
- Lint enforces three house rules (`scripts/lint-rules.mjs`): scenes name no colour,
  typeface or curve; nothing animates layout, `filter` or `boxShadow`; scenes use
  `useTime()` and `seeded()`, never timers or `Math.random()`.
- Anything that must stay in step with something else reads the scene clock:
  `const t = useTime()` from `src/engine/clock`, with `span`, `track` and `easing`. Compute
  the frame from `t` alone, and use `seeded()` for randomness.
- The frame is always laid out at the format's own size (1920×1080 for landscape) and
  scaled to the window as a whole, so a pixel is a frame pixel everywhere: preview,
  screenshot and recording match.
- Slide scenes size things in `cqw` / `cqh` (1% of the frame) and `tokens.type.*`. Kit
  scenes use plain pixels inside a `<Surface>`; do not mix the two in one element tree.
- Colour is semantic: `tokens.data.before*` marks the old state or the problem,
  `tokens.data.after*` the new state or the fix. On `tokens.bg.title` or `tokens.bg.alt`,
  text uses `tokens.text.onDark` and `tokens.text.onDarkMuted`.
- Keep text to a kicker, a headline and at most one supporting line.

Register the scene in `src/scenes/index.js` as `{ id, bg, dur, Component }`, plus
`sfx: [{ at, name }]` for sound when the user chose sound (the shipped effects are game
sounds for the world kit, not a default). `dur` is the end of the last animation plus reading time:
1.5 s for a headline, 2.5–4 s when there is a figure to take in. A scene fades and slides
in over half a second; `cut: true` makes it cut in, for a scene that brings its own
entrance or continues the previous picture. Import a scene that uses `kits/three` with
`lazy`, and pass the same loader as `preload` (see `SpaceScene` in `scenes/index.js`).

## Checking your work

```bash
npm run lint && npm run build
npm run shots                    # every scene → out/shots/sheet.jpg
npm run shots -- <id> 1,3,5,8    # one scene at several seconds → out/shots/<id>/sheet.jpg
npm run look -- 1,2.5,40         # those seconds of the whole film, on one sheet → out/look.jpg
npm run smooth                   # does every frame fit 1/60 s on a slower computer?
npm run collide                  # do cards marked data-group="<set>" cover each other in any frame?
npm run flash                    # after recording: does part of the picture blink out in any frame?
```

A scene is done when the commands pass, the report shows no overflow, taste notes or
console errors, and the images show every element in place. A `taste:` note names a
pattern that makes a frame look generated; the fix for each is in the skill's
`references/design.md`. The default shot is taken 0.3 s before `dur`
runs out, so anything missing has an animation that ends too late. Parts that are meant to
extend past the frame carry `data-bleed`, and the report skips everything inside them:
check a level or a 3D scene by eye.

## Changing the style

Point `src/theme.js` at another file in `src/themes/`, or make one from brand colours:
`npx gertie theme <id> --paper <hex> --ink <hex> --accent <hex>`. Run `npm run shots`
after any style change.

## Things the code does not say

- A scene arrives by `transition`: `'fade'` (default), `'cut'` (also `cut: true`) or
  `'wipe'`, a band of the next scene's ground that covers the frame for its first half.
  Nothing animates out: `Stage` swaps scenes by `key` with no `AnimatePresence`, so the
  `exit` values on presets never play. A cut or wipe changes the background at once; only
  the fade blends it. In autoplay a wipe starts early, so the film keeps its length.
- **Grounds.** A film that changes colour every scene lists `grounds` in the style
  (`overrides: { grounds: { wine: { bg, accent }, … } }`), names one per scene
  (`{ id, ground: 'wine', … }`), and reads it with `useGround()` from `engine/ground`.
  Scenes use the roles (`ground.bg`, `ground.accent`, `ground.ink`), never colour names,
  so a new style file restyles the film without touching a scene.
- **Beat times in one file.** Scene files may export only components (lint enforces it).
  Keep a film's beat times, durations and `sfx` cues in `src/scenes/<film>/timing.js`,
  imported by the scenes and by `index.js`, so picture and sound stay in step.
- `npx gertie init` makes the project a git repository. Commit at each approved step (the
  treatment, the look test, the built film, the recording) so an earlier pass can come back.
- `record.mjs` and `npm run shots` open the deck with `?render`, which replaces the
  browser's clock, timers and animation frames with ones stepped by hand
  (`src/engine/virtual-time.js`). It must be installed before Framer Motion or three.js
  loads, so `main.jsx` imports nothing else statically; the app starts in `boot.jsx`.
  Animated GIFs and iframes do not follow that clock. Animate colours as hex or `rgb()`:
  Framer Motion cannot step `oklch()` or `lab()`. Sound is mixed in afterwards
  from the scenes' `sfx` cues and `deck.music`; the live deck only makes sound after a click.
- A scene `id` is shared by `?scene=<id>`, `npm run shots -- <id>` and `src/narration.json`.
  Renaming a scene means renaming it in each.
- Files in `public/` are addressed from the root: `public/sfx/coin.wav` is `/sfx/coin.wav`.
- A style's fonts come from the network (`meta.fonts`) each time the deck loads, including
  inside `shots` and `record`. Offline, the deck waits 3 s and carries on in fallback
  fonts without failing, so a sheet in the wrong typeface means the fonts did not load.
- `src/narration.json` feeds `npm run narrate`, which writes `out/vo/NN-<id>.mp3`; the
  recorder mixes those clips in when they exist.
- **The user's own recording.** `npm run voice -- <file>` writes `public/audio/voice.wav` and
  `src/voice.json`; `--breath 7.8:0.6` adds a pause. Scenes then take their lengths from
  `withVoice([{ id, at, … }])`, where `at` is a second of the untouched recording. Never edit
  `voice.json` or add up breaths by hand; `heard(t)` in `engine/voice.js` gives the film second.
- `deck.subtitles` is the text of an `.srt`, imported with `?raw`, in the recording's seconds.
  `record` writes it in the film's seconds as `<name>.subtitles.srt`. `subtitles: false` on a
  scene hides them there.
- `npm run shots` checks layout and taste as well as overflow: text cut off by its box,
  text over text, one-word headline endings, contrast against the actual pixels, loud
  colour overload, glows, glass and type spacing. Mark decoration meant to run past the
  frame `data-bleed`, text meant to sit on other text `data-overlay`, and a showcase whose
  subject is the pattern `data-taste-skip`. Scenes on the scene clock also get a
  mid-motion filmstrip in `out/shots/<id>/`.
- A canvas is wiped whenever its `width` or `height` attribute changes, even by a pixel. A
  part that draws on one and changes size draws again on every change of size, or keeps the
  attributes fixed and scales with CSS.
- `npm run cover -- <id> <second>` draws one moment at twice the film's size for a cover or
  thumbnail, and leaves out whatever is marked `data-cover-hide`.
- The starter scenes are a tour of what the base can do, with invented numbers. A finished
  film lists only its own scenes, with the user's real figures; where a figure is unknown,
  ask for it.
