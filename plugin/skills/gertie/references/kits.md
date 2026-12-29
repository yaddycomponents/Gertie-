# Kits: beyond slides

A scene does not have to be a slide. Five kits ship in `src/kits/`, and one deck can mix
them freely. Each has a working example in `src/scenes/` — read it before writing your own.
(The depth kit's example is its section below.)

**Props and defaults are the function signatures in the kit files**, each with a comment
above it. They are short: read the signature of every part you use. This page holds what
the signatures do not say: units, origins, sizes and how to stage a scene. When a kit
lacks a part the scene needs (a checkbox row, a rolling counter), add it to the kit file
in the same style, driven by the clock, then use it from the scene.

| Kit | File | For | Example scene |
|---|---|---|---|
| Interface | `kits/ui.jsx` | a product screen drawn in code | `UiScene.jsx` |
| World | `kits/world.jsx`, `kits/level.js` | a side-scrolling level that tells the story | `WorldScene.jsx`, `world.level.js` |
| 3D | `kits/three.jsx` | three.js objects and camera moves | `SpaceScene.jsx` |
| Depth | `kits/depth.jsx` | a camera over flat layers, tilted panels, a before/after wipe | the section below |
| Sound | `engine/audio.js` | effects on cues, a music bed | the `world` entry in `scenes/index.js` |

## The scene clock

Preset animations run by themselves. Everything in the kits is drawn from the **scene
clock** instead: seconds since the scene appeared.

```js
import { useTime, span, track, easing, seeded } from '../engine/clock'

const t = useTime()                                  // re-renders every frame
const p = easing.out(span(t, 2, 2.5))                // 0 → 1 between second 2 and 2.5
const [x, y] = track(t, [[0, [0, 0]], [3, [400, 80]]])   // keyframes
const jitter = seeded(n)                             // repeatable "random" 0..1 for item n
```

Write a clock scene as a pure function of `t`: position, visibility and state all computed
from it, nothing remembered between frames. Then any second of the scene can be shot and
checked: `npm run shots -- <id> 1,3,5,8` (exact to the frame).
In the live preview, `?scene=<id>&t=3.2` freezes the clock at that second. Use `seeded()`
wherever you want randomness, so two renders match.

A preset's `delay` counts from the same instant as the clock, so `delay={2.7}` and
`t >= 2.7` are the same moment. Use the clock for anything that changes state on a cue
(a switch, a counter, a row being ticked); a preset only plays an entrance.

## Design pixels and `Surface`

Slide scenes use fluid units (`cqw`, `tokens.type.*`). Kits use **design pixels inside a
`<Surface>`**, which scales a fixed-width canvas to the frame. `width` is the zoom:
`<Surface width={1600}>` shows everything 20% larger than `width={1920}`. Inside a Surface,
size things in plain pixels, including text.

The Surface's height follows the frame: `width × 9/16` on landscape (1600 → 900). To turn
a position read off a 1920-wide screenshot into Surface pixels, multiply by
`width / 1920`.

## Interface kit

Draw the product; a screenshot dates, leaks data and cannot move.

- `AppShell` — nav rail, header with breadcrumb and search, content area. `Panel` — a
  titled card. `Window` — a plain title-bar window. `ListItem` — real with `name`,
  placeholder without. `Bar`, `Avatar` — placeholders.
- `Thread` + `Msg` — an email thread; `Msg ai` is the assistant's message. `Bubble` — chat.
  `Attach`, `Sent`, `Spark`.
- `Typed`, `Composing` — text that types itself; three dots while "writing".
- `Button`, `Toggle`, `Feature` (a capability with a switch), `Pill`, `Strike` (old value
  struck, new one beside it), `Stat`, `Caption`.
- `Cursor` — a pointer that glides between points and clicks. Its coordinates start at
  the top-left of the element it is placed in. Inside an `AppShell` that is the content
  area, which begins 64 px right of and 60 px below the Surface's corner (the rail and the
  header): subtract (64, 60) from a Surface position. The tip of the arrow is the point.
- `Code`, `Diff`, `Progress`.

How to stage a product moment:

1. **One shell, on screen throughout.** Move the focus inside it; cut between scenes only
   when the screen itself would change.
2. **Placeholder bars for everything except the story.** One real row among grey bars is
   where the eye goes.
3. **Cadence:** shell and panels 0.3–0.9 s → the trigger (a click, an arriving message) →
   a beat of "working" (`Composing`, about 1 s) → the result types in (45–50 characters a
   second) → confirmation (`Attach`, `Sent`, a `Pill`) → outcome (`Stat`, `Strike`) →
   `Caption` last.
4. **The pointer explains cause.** It glides for under a second, presses, and the thing it
   pressed changes on the same frame. Check its aim with a shot at the second of the
   click: `npm run shots -- <id> 2.8`. Let it come to rest on something real, not on a
   placeholder row.
5. **Invent the product.** Made-up names, people and figures; never a real company's
   screens, logo or customer data unless the user supplies them for their own product.

## World kit

A level instead of a slide: a hero runs the story and the world gives up one fact at a time.

The level is a script (`kits/level.js`), and everything else hangs off its times:

```js
const script = level({ x: 140, speed: 760 }).wait(0.5)
script.run(1410).jump(1410, 120, { mark: 'bump0', cue: 'bump' }).wait(1.2)
script.run(4130).mark('flag').cue('win').wait(2.3)
export const L = script.done()     // L.at(t) → { x, y, pose } · L.marks · L.cues · L.total
```

Parts (`kits/world.jsx`): `World` (sky, hills, clouds, ground, camera, `hud`), `At`,
`Hero`, `Block`, `Coin`, `Burst`, `Pop` + `Card`, `Flag`, `Pixels`, `Sprite`. Register the
scene with `dur` from `L.total` and `sfx: L.cues`.

Geometry, in world pixels:

- `view` is how much of the world fits across the frame; the visible area is
  `view × (view × 9/16)`, so 1500 × 844 on landscape. The ground strip is 200 tall and
  `<At y={0}>` stands on it, leaving about 640 above the ground.
- The hero is 200 wide and 160 tall with its head near `x + 150`: running to
  `thing.x − 150` puts the head under the thing. A block is 120 square; a block at
  `y: 280` is a comfortable jump (`jump(to, block.y − 160)`).
- `jump` takes 0.6 s; its `mark` and `cue` land on the top of the jump, the moment of
  impact. `cue(name, dt, gain)` and `mark(name, dt)` are offset `dt` seconds from the
  script's current end.
- The `hud` is laid out in the same view pixels from the frame's top-left, on top of the
  world. A card that pops above a block at `y: 280` reaches the top 150 px, where a HUD
  line sits: keep HUD text to the corners. Clouds drift through the top third;
  `<World sky={false}>` removes them when a headline needs a clear field.
- `Block` takes a `color`; the default is the page colour, so it stays neutral. The hero
  takes `color` too: keep it distinct from the ground.

- **One fact per stop.** A block, a door, a sign: each reveals a single number or name.
- **Reveal by impact.** The hero's head hits the block on the frame the card appears.
  Give the `Pop` a `hold` a little longer than the stop, so the card fades as the hero
  leaves instead of trailing across the screen.
- **Keep it moving.** About 1 s standing after the jump lands (`.wait(0.9)` to
  `.wait(1.2)`) is enough to read one card. Idle time is the first thing to cut: halve
  every `wait` before adding content.
- **The camera follows** (`follow()`); `view` on `<World>` is the zoom.
- **Finish on a beat:** flag, a burst, two lines of summary.

### Your own art

The hero, blocks and coins are drawn in code so a level works with no files, and take the
style's colours. Replace any of them with images in `public/`:

```jsx
<Hero {...L.at(t)} t={t} width={200}
  sprites={{ idle: '/hero/idle.png', run: ['/hero/run1.png', '/hero/run2.png'], jump: '/hero/jump.png' }} />
<Block image="/tiles/block.png" usedImage="/tiles/used.png" … />
<Coin image="/tiles/coin.png" … />
<Flag sprites={{ pole: '/tiles/pole.png', flag: ['/tiles/flag1.png', '/tiles/flag2.png'] }} … />
<At x={900} y={0}><Sprite src="/props/tree.png" width={220} /></At>

<World … background="linear-gradient(#dff6f5, #c2e3e8)"
  layers={[{ src: '/bg/clouds.png', tile: 1040, height: 260, bottom: 392, speed: 0.12 }]}
  tiles={{ top: '/tiles/grass.png', fill: '/tiles/dirt.png', size: 100 }}>
```

`layers` are image bands that repeat sideways and scroll at their own `speed` (0 still, 1
with the ground): that difference is the parallax. `tiles` replaces the drawn ground.
`<Coin image>` also takes a list of frames to flip through.

**Build the level raw first, then add art.** Art goes in through props only, so the level
script, the timing and the sound cues do not change. Keep the raw version working: with
`<Wipe>` from the depth kit the same level plays raw and with art in one scene.

Export every frame of a character on the same canvas size with the feet on the bottom
edge, so poses swap without jumping. Or draw a character as text with `Pixels`: one
character per pixel, coloured by a palette.

## 3D kit

```jsx
<Space shots={[{ t: 0, pos: [8, 5, 10] }, { t: 4, pos: [0, 2, 8], look: [0, 0.6, 0] }]}>
  <Move at={[0, 0, 0]} spin={0.4} bob={0.1}>
    <Model src="/models/product.glb" height={2} />
  </Move>
</Space>
```

`Space` is the stage (transparent, lit from the style, camera on `shots`). `Move` animates
a group by keyframes on the clock: `pos`, `rot`, `scale`, plus `spin` and `bob`. `Model`
loads a `.glb` from `public/`, scales it to `height` and stands it on the ground. Plain
three.js meshes work as children, as in the example scene.

Load a 3D scene on demand, and give its entry the loader so the file is fetched while
earlier scenes play:

```js
const loadSpace = () => import('./SpaceScene')
const SpaceScene = lazy(loadSpace)
{ id: 'space', …, preload: loadSpace, Component: SpaceScene }
```

For a model, call `preloadModel('/models/product.glb')` (from `kits/models`) at the top of
the scene file. `npm run record` draws 3D on the graphics card; on a Linux server it uses
the processor unless `GPU=1` is set, which takes longer and drops no frames.

- **3D is for the moment, not the explanation.** Explain with flat scenes; use 3D for the
  reveal, the object, the place. A step-by-step process told in 3D is hard to follow.
- **Camera moves are slow:** 3–4 s per shot, eased, two to four shots per scene.
- **Labels stay 2D.** Lay headline and captions over the canvas as ordinary elements.
- **Light with point and directional lights.** Give depth with `haze` and a few small
  drifting shapes behind the subject.
- **Compress models.** A generated or scanned model is often 50 MB or more:
  `npx @gltf-transform/cli optimize in.glb out.glb --texture-size 1024` brings it to a few
  MB, and `Model` reads the result.

## Depth kit

Flat scenes get depth from layers that answer one camera at different rates.

```jsx
<Surface width={1920}>
  <Camera shots={[{ t: 0, x: -400, y: -130, zoom: 1.45 }, { t: 3.5, x: 0, y: 0, zoom: 1 }]}>
    <Backdrop />                                    {/* far: colour fields, dot grid */}
    <Plane depth={0.5} opacity={0.35}>…</Plane>      {/* far: soft, slow */}
    <Plane depth={1}>
      <Tilt rot={[[0, [4, 14]], [6, [2, 8]]]} style={{ position: 'absolute', left: 90, top: 150 }}>
        …a panel: a terminal, a card, a product screen…
      </Tilt>
    </Plane>
    <Bokeh />                                        {/* near: soft discs at the edges */}
  </Camera>
</Surface>
```

- **`depth` is how much a plane follows the camera:** 0 never moves, 1 is the subject,
  above 1 is in front of it. The camera's `x`, `y` are pixels from the centre of the
  frame; on a depth-1 plane that point lands in the centre at any `zoom`.
- **Start close, pull back.** Open on the one thing to read (zoom 1.4–1.5), then pull out
  to show what it produced. A scene that opens wide on a small panel wastes its first seconds.
- **Text lives on the depth-1 plane, sharp.** Far planes are dim and soft; near planes are
  shapes only.
- **No blur filters on moving layers.** They stutter in the live deck. Blur a far
  image once in the file (`ffmpeg -i a.jpg -vf gblur=sigma=4 far-a.jpg`); `Bokeh` is a
  gradient, not a filter.
- **`Tilt` turns a panel in space** on a soft shadow. Keep it under 20°, and ease it
  toward flat while the viewer reads. `shadow={false}` for a group of separate cards.
- **Captions sit outside the `Camera`,** so they stay still while everything else moves.

### Before and after

```jsx
<Wipe at={2.1} duration={1.1} labels={['Raw · drawn in code', 'With your art']}
  before={<Level t={t} />} after={<Level t={t} art={ART} />} />
```

`after` lies underneath and a divider clears `before` away. Both sides read the same
clock, so a clock-driven scene stays in step across the line: the same level, the same
camera move, the same chart. Give `before` at least 1.5 s first, keep the framing
identical on both sides, and hold `after` for 2 s or more. This is the strongest shot in
a film about a change: give it the most time.

## Transitions and grounds

```js
{ id: 'speed', ground: 'forest', transition: 'wipe', dur: 6, Component: SpeedScene }
```

- `transition`: `'cut'` (or `cut: true`), `'fade'` (default) or `'wipe'`. A wipe sweeps a
  band of the next scene's ground across the frame and swaps the scene under it.
- `ground`: a name from `tokens.grounds` in the style file, each `{ bg, accent, ink? }`.
  The stage takes its background from it, and `useGround()` (from `src/engine/ground`)
  gives the scene its `bg`, `accent` and `ink`. Use these roles in scenes, never colour
  names, so changing the style file restyles every scene.

## Recap kit

`src/kits/recap.jsx`, for year-in-review and story films. Every part runs on the scene
clock and takes its colours from the scene's ground.

| Part | What it is |
|---|---|
| `Grain` | film grain over the frame, 0.04–0.08 opacity; hides banding after compression |
| `Swirl` | a liquid shape in the accent's hue, drifting; behind shapes, never behind words |
| `BigNum` | a count-up whose width never changes (the final value reserves its space); `glow` for a soft halo |
| `Sticker` | a stamp that lands on its beat; place it beside the number it annotates, not over it |
| `Confetti` | a burst for the payoff |
| `BarList` | bars sized by value, first in the accent; long labels fold onto two lines |
| `TradingCard` | the number-one item as a card with a passing sheen; tilt it inside a `Camera` move |

```jsx
<Surface width={1920}>
  <Swirl x={1550} y={260} size={1000} />
  <BigNum to={212} at={0.3} size={380} glow />
  <Sticker at={1.6}>2.4×</Sticker>
  <Grain />
</Surface>
```

## Sound

A scene entry may list cues; the live deck plays them and `npm run record` mixes them into
the mp4 at the same moments.

```js
{ id: 'launch', dur: 8, sfx: [{ at: 1.2, name: 'coin' }, { at: 3, name: 'win', gain: 0.8 }], Component: Launch }
```

`name` plays `public/sfx/<name>.wav`; `src` plays any file under `public/`. The shipped
effects (`coin`, `jump`, `bump`, `reveal`, `win`, `tick`, `power`, `blip`) are retro game
sounds for the world kit. A film gets sound only when the user chose it in the treatment,
and gets their own or licensed sounds found with them: see Sound in
[editing.md](editing.md). For a music bed,
set `music: { src: '/audio/bed.mp3', gain: 0.3, fade: 1.2 }` in `src/deck.js`. In the live
deck, sound starts after the first click or key press, as browsers require.

**The user's own recording** is brought in with `npm run voice`: see [voice.md](voice.md).

**Narration** made by a voice service is optional. `src/narration.json` holds one line per scene id with a time
budget; keep its ids in step with `scenes/index.js`, or empty its `scenes` list when the
film has no voice. `node scripts/tts.mjs --dry` checks each line against its budget with
no key. `npm run narrate` needs the user's own ElevenLabs key and voice id (the header of
`scripts/tts.mjs` says how to pass them; never write a key into a file) and writes `out/vo/NN-<id>.mp3`, and `npm run record` then starts each clip 0.4 s into its
scene. Write for the ear: one sentence per scene, about 2.2 words a second.

Land each effect on the frame of the thing it belongs to. When there is music, give scenes
a whole number of beats (see [motion.md](motion.md)).

## Formats

`src/deck.js` sets `format`: `landscape` (1920×1080), `vertical` (1080×1920) or `square`
(1080×1080). Shots and the recording follow it. Preview another with `?format=vertical`.
For vertical, keep the subject in the middle 60% of the height: phone apps cover the top
and bottom. A Surface or World keeps its width, so on a tall frame everything shrinks and
the space above it grows: reduce `width` / `view` to about half (for example `view={800}`)
and stack what sat side by side.

## Assets

Files go in `public/` and are addressed from the root: `public/models/a.glb` → `/models/a.glb`.

- **Use only what the user owns or what is openly licensed.** The user's own product,
  photos, models and generated art; CC0 or similarly open packs. Leave out other
  companies' characters, logos, footage and music, including "homages".
- **Ask where an asset came from** when the user supplies one, and keep the licence note
  beside it (see `public/sfx/LICENSE.txt`).
- **Credit sources** on the closing scene when a licence asks for it.
- **When the user puts someone else's clips or songs in a personal film,** say before they
  post it that the owners can claim, mute or block it, that no length is short enough to be
  free, and that a credit is not permission. Suggest a private upload first, where the site
  shows its claims, and keep an export with the voice only so the music can be changed.
- **What the user gave goes on screen.** Their picture, page, cover or screen is shown
  itself, never redrawn as a stand-in. If something in it should not be seen, ask which
  part to leave out, and show the rest.
- **Otherwise prefer drawing in code** (`Glyph`, `Pixels`, kit parts, plain shapes) when it
  will do: it takes the style's colours and needs no file.
- **Prepare images for the look:** for pixel art, downscale and limit the palette, then
  show it with `Sprite` (crisp scaling):
  `ffmpeg -i in.jpg -vf "scale=120:-1:flags=neighbor,split[a][b];[a]palettegen=max_colors=48[p];[b][p]paletteuse=dither=bayer" out.png`
- **Tint a rendered object to the page** rather than placing it raw: one object, centred,
  in the page's colours.
