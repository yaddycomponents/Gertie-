# Motion Deck

Presentations written as code that play, and export, like motion graphics.

A deck is a list of React scenes. Each scene is a few lines of layout that pull every colour
from one token file and every movement from one preset file, so a whole film stays
consistent without anyone hand-tuning a curve. Step through it live with the arrow keys, or
run one command to get a crisp 1080p `.mp4`.

![Six scenes from the demo deck](docs/preview.jpg)

Built with React, Vite and Framer Motion. The repo ships with a ten-scene demo deck that
explains the engine by using it.

## Quick start

```bash
npm install
npm run dev        # http://localhost:5173
```

| Key / action | Does |
| --- | --- |
| `→` · click · `PageDown` | next scene |
| `←` · Shift-click · `PageUp` | previous scene |
| `Space` | play / pause autoplay |
| `Home` / `End` | first / last scene |

| URL parameter | Does |
| --- | --- |
| `?play` | start in autoplay |
| `?scene=numbers` or `?scene=6` | open on a scene, by id or index |
| `?hold=1.4` | linger extra seconds on every scene |
| `?clean` | hide the progress dots and cursor |

## How it's built

Three layers, each built on the one before it.

1. **Tokens — `src/theme.js`.** Colours, fonts, the type scale, durations and easings.
2. **Presets — `src/motion.js`.** Every animation (`fadeUp`, `maskReveal`, `popIn`, `growX`,
   `drawIn`, `flash`, …) as a function you spread onto a `motion.*` element.
3. **Scenes — `src/scenes/*.jsx`.** Compose tokens, presets and the components in
   `src/components/`. `src/scenes/index.js` lists them in play order.

The palette carries meaning: **rose** is before / the problem, **sage** is after / the fix.
Cream is the normal slide background, rose is for title and chapter cards, sage for the payoff.

## Add a scene

**1. Create `src/scenes/MyScene.jsx`:**

```jsx
import Diamond from '../components/Diamond'
import { Kicker, MaskReveal, Line } from '../components/Text'
import { tokens } from '../theme'

export default function MyScene() {
  return (
    <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column',
                  alignItems: 'center', justifyContent: 'center', gap: '1.6vw' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
        <Diamond size={8} color={tokens.text.eyebrow} delay={0.3} />
        <Kicker delay={0.2}>Part X · Your topic</Kicker>
        <Diamond size={8} color={tokens.text.eyebrow} delay={0.3} />
      </div>

      <MaskReveal delay={0.4} size={tokens.type.h2}>Your headline</MaskReveal>

      <Line delay={0.9} size={tokens.type.rowLabel}>Your point, in one short line.</Line>
    </div>
  )
}
```

**2. Register it in `src/scenes/index.js`:**

```js
import MyScene from './MyScene'
// ...
{ id: 'my-scene', bg: tokens.bg.primary, dur: 6, Component: MyScene },
```

`dur` is how many seconds the scene stays up during autoplay: the moment your last
animation finishes, plus about 1.5 seconds to read it.

### Building blocks

| Component | Use for |
| --- | --- |
| `Kicker` · `MaskReveal` · `Line` | eyebrow · big serif headline · body line |
| `CountUp` (`components/Number.jsx`) | a number that counts up to its value |
| `Flash` · `Delta` | a highlight flash · a `−65%` chip |
| `Box` | a labelled box that pops in |
| `Glyph` | a line icon that draws itself (`speed`, `layers`, `split`, `merge`, `doc`, `check`, …) |
| `Skeleton` | a shimmering placeholder |
| `Diamond` · `Frame` | ornaments |
| `Chapter` | a full chapter-divider card |

## Export a video

```bash
npx playwright install chromium   # one-time: downloads the browser
npm run record                    # build → play → capture → deck.mp4
```

`record.mjs` builds the deck, plays it in a headless browser at 1920×1080, captures the
frames as it runs and encodes them to `deck.mp4`. Capture is real-time, so a one-minute deck
takes about a minute. ffmpeg is bundled.

| Variable | Default | Does |
| --- | --- | --- |
| `OUT` | `deck.mp4` | output file |
| `FPS` | `30` | output frame rate |
| `TAIL` | `7000` | milliseconds to keep recording on the last scene |
| `HOLD` | `0` | extra seconds on every scene |

## Narration (optional)

`src/narration.json` holds one line of voice-over per scene, keyed by scene `id`.

```bash
npm run narrate -- --dry          # word counts and timing against each scene's budget
ELEVENLABS_API_KEY=... VOICE_ID=... npm run narrate
```

The second command calls the ElevenLabs API and writes one clip per scene to `out/vo/`,
ready to lay under the video in an editor. Each request passes its neighbours as context so
the voice stays consistent from clip to clip.

## Working with Claude Code

`CLAUDE.md` gives Claude Code the conventions above, so a prompt like *"add a scene that
compares these three numbers"* produces a scene that uses the existing tokens and presets.

## About the demo data

The numbers in the demo deck are invented to show the components. They are not measurements
of any real product.

## License

MIT — see [LICENSE](LICENSE). Fonts (Yeseva One, Josefin Sans, Space Mono) load from Google
Fonts under the SIL Open Font License.
