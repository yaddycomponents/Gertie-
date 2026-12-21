# Motion Deck

A deck is the ordered `scenes` array in `src/scenes/index.js`; `Stage` plays it. Every visual
decision flows through three layers:

- **Tokens** — `src/theme.js` owns every colour, font, type size, duration and easing.
- **Presets** — `src/motion.js` owns every animation, as functions returning props to spread
  onto a `motion.*` element.
- **Scenes** — `src/scenes/*.jsx` arrange tokens, presets and `src/components/*`.

## Writing a scene

- Take every style value from `tokens`. When a scene needs a colour or size that is missing,
  add the token to `theme.js` first, then use it.
- Take every animation from a preset: `<motion.div {...fadeUp({ delay: 0.5 })} />`. When a
  scene needs a new move, add the preset to `motion.js` first, then spread it.
- Sequence a scene with `delay`, in seconds from the moment the scene appears.
- The root element fills the stage: `position: 'absolute', inset: 0`.
- Colour is semantic: `tokens.data.before*` (rose) marks the old state or the problem,
  `tokens.data.after*` (sage) marks the new state or the fix.
- On a `tokens.bg.title` or `tokens.bg.alt` background, text uses `tokens.text.onDark` and
  `tokens.text.onDarkMuted`.
- Keep text to a kicker, a headline and at most one supporting line. Shapes and motion carry
  the point.

Register the scene in `src/scenes/index.js` as `{ id, bg, dur, Component }`. Set `dur` to the
end of the last animation (its `delay` plus its duration) plus 1.5 seconds of reading time.

## Checking a scene

Run `npm run lint` and `npm run build`, then open `/?scene=<id>` on the dev server and look
at it. The scene is done when both commands pass, nothing overflows a 1920×1080 viewport (the
size `record.mjs` captures), and every element has finished animating before `dur` elapses.

## Things the code does not say

- Scene transitions are enter-only. `Stage` swaps scenes by `key` with no `AnimatePresence`,
  so the `exit` values on presets never play.
- `record.mjs` captures in real time because Framer Motion's fades run on the compositor
  timeline, which a virtual clock does not drive. Recording takes as long as the deck.
- A scene `id` is shared by `?scene=<id>` and `src/narration.json`. Renaming one means
  renaming it in both.
- Sample numbers in the demo scenes are invented. Keep new demo content fictional.
