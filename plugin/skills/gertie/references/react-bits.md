# Borrowing from React Bits

[React Bits](https://reactbits.dev) is a large library of animated React components. Gertie
does not include any of it, but a film can add one when the kits have no answer.

## When to suggest it

Look in this order, and stop at the first that works: a preset in `src/motion.js`, a part in
`src/components/` or `src/kits/`, then React Bits. Suggest it when a beat needs:

- a **living background** for a title, a quote or an ending: satin, contour lines, light;
- a **text effect with a meaning**: a departure board for a launch or a date, a scramble for
  something decoded, a rotating word for a list of audiences.

Do not suggest it for a headline that only needs to arrive (`Lead`, `MaskReveal`), a number
that counts (`Ticker`, `BigNum`), or anything that answers a mouse or a scroll. A film has
neither.

At most two in a film, never two in one scene, and never behind a chart or small text. Tell
the user in one line what you would add, where and why, and that it is third-party code
under its own licence; add it when they agree.

## The licence

MIT with the Commons Clause. A film, website or product may use the components, paid work
included. The components themselves may not be sold or shared, "alone, in a bundle, or as a
ported version". So:

- use them inside the user's own film, and leave `src/vendor/react-bits/LICENSE.md` there;
- never copy or rewrite one into Gertie, a template, a starter or a package;
- if the user means to give away or sell the project's source, say so before adding one.

This is a summary, not legal advice.

## Adding one

```bash
npm run bits -- Silk        # → src/vendor/react-bits/Silk/, with its licence and packages
```

Older projects have no `bits` command: copy `scripts/bits.mjs` and its `package.json` line
from a fresh `npx gertie init`. The official `shadcn` command needs configuration a Gertie
project does not have.

Then read the props at the top of the component's file, and:

1. **Put it on the theme.** Pass colours from `tokens` to its colour props; the defaults are
   its own purple. Set the font and size on the element around it if it has no prop for them.
2. **Turn the visitor off:** `mouseInteraction={false}`, `clickRipple={false}`, and any
   other pointer or hover prop. For text, use the option that starts on view or on mount.
3. **Play once.** `loop={false}` where there is one, so the scene can rest.
4. **Keep it quiet.** Lower the speed until the lead is the first thing you see. It is a
   background or it is the lead, never both.
5. **Tell the taste check** when a text effect builds letters from overlapping pieces, as
   `SplitFlapText` does: put `data-taste-skip` on the element around it, and nothing else in
   there. Judge its size and contrast by eye instead.
6. **Leave its files alone.** Wrap it in a scene; lint skips `src/vendor/`. The exception is
   time: when your own cards must move with it, give the film's copy a `time` prop in place
   of its own clock.

```jsx
import Silk from '../vendor/react-bits/Silk/Silk'
import { tokens } from '../theme'

<div style={{ position: 'absolute', inset: 0 }}>
  <Silk color={tokens.bg.title} speed={2} noiseIntensity={0} mouseInteraction={false} clickRipple={false} />
</div>
```

## What has been tried

101 backgrounds and text effects were stepped through Gertie's recorder with their default
settings (December 2026). These moved by themselves and looked usable in a film:

| For | Components |
|---|---|
| Calm, behind a title | `Silk`, `Waves`, `Threads`, `LineWaves`, `Topography` |
| Light and colour | `SoftAurora`, `Aurora`, `LightRays`, `SideRays`, `Grainient`, `GradientWaves` |
| Loud, for one moment | `LiquidChrome`, `PixelSnow` |
| Text | `SplitFlapText`, `ScrambledText`, `Shuffle`, `TextType`, `FoldText`, `StrokeText` |

- **Nothing moved** without a scroll or a pointer: `GridDistortion`, `CurvedLoop`, `ScrollFloat`,
  `ScrollReveal`, `SplitText`, `TextCursor`, `VariableProximity`.
- **Used in a finished film:** `GridMotion` as the moving grid of
  [continuous.md](continuous.md) and `GhostFibers` as faint light in the corners, both given a
  `time` prop; `HoloCard` for one winning card, at an intensity of about 0.3 (at 0.85 the foil hid
  the face). `CircularGallery` left trails and grey stand-ins, and was dropped.
- **Not tried:** `AeroShards`, `ShapeWaves`, and the rest of the Animations, Components and Micro groups. Most
  of those are controls for a website.
- **Two exports may differ slightly** for some of them, `Aurora` among them. Each scene of one
  export is drawn in one go, so it is consistent in itself. After re-exporting part of a
  film, use the whole scene, not a piece of it.

## Checking it

`npm run shots -- <id> 0.5,1.5,3,5`, and look: is it moving, on the theme, and quieter than
the lead? Is the text over it easy to read in every frame? `npm run smooth` does not time
the painting of a full-screen effect, so ask the user to watch that scene live once.
