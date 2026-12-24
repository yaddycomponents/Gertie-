// World kit: a side-scrolling level drawn from the scene clock.
//
// The hero, blocks and coins here are drawn in code so a level works with no files.
// Each one also takes your own art: put images in public/ and pass them in
// (<Hero sprites>, <Block image>, <Coin image>, or <Sprite> for anything else). Everything takes `t`
// and a time from the level script, so the picture at any second is always the same.
// Sizes are design pixels; y is measured up from the ground. `view` on <World> is how
// many pixels of level fit across the frame: a smaller view is a closer camera.

import Surface from '../components/Surface'
import { tokens } from '../theme'
import { useSurface } from '../engine/frame'
import { span, easing, seeded } from '../engine/clock'

const INK = tokens.text.primary
const hard = `8px 8px 0 ${tokens.skeleton.base}`

// The stage for a level: sky, drifting clouds, far hills, the ground, and a world layer
// that slides under the camera. Children are placed with <At>. `hud` stays put.
//   view    how many world pixels fit across the frame: smaller zooms in. The visible
//           area is view × (view × frame height / frame width): 1500 × 844 on landscape.
//   ground  height of the ground strip; <At y={0}> stands on top of it.
//   hud     laid out in the same view pixels, from the frame's top-left corner.
//   sky     false leaves the clouds out, for a clear field behind a headline.
// With your own art (images in public/; pixel art stays crisp):
//   background  CSS for the sky, such as a colour or a gradient
//   layers      image bands that scroll at their own speed, far to near:
//               [{ src, tile: width of one repeat, height, bottom, speed: 0 still … 1 with the ground, opacity }]
//               When given, they replace the drawn hills.
//   tiles       the ground: { top: image for the surface row, fill: image below it, size }
export function World({ t, camera = 0, length = 4000, view = 1500, ground = 200, hud, sky = true, background, layers, tiles, children }) {
  const { W, H } = useSurface(view)
  const bushes = Math.ceil(length / 700)
  const hills = Math.ceil((length * 0.2 + W) / 420) + 1
  const clouds = Math.ceil((length * 0.4 + W) / 520) + 2
  return (
    <Surface width={view}>
      <div data-bleed style={{ position: 'absolute', inset: 0, overflow: 'hidden', background }}>
        {layers?.map((layer) => (
          <div key={layer.src} style={{
            position: 'absolute', left: -layer.tile, right: -layer.tile, bottom: layer.bottom ?? ground, height: layer.height, opacity: layer.opacity ?? 1,
            backgroundImage: `url(${layer.src})`, backgroundSize: `${layer.tile}px ${layer.height}px`, backgroundRepeat: 'repeat-x', imageRendering: 'pixelated',
            transform: `translateX(${-((camera * (layer.speed ?? 0.3)) % layer.tile)}px)`,
          }}
          />
        ))}
        <div hidden={Boolean(layers)} style={{ position: 'absolute', left: 0, bottom: ground, transform: `translateX(${-camera * 0.2}px)` }}>
          {Array.from({ length: hills }, (_, n) => {
            const h = 180 + seeded(n, 3) * 220
            return <div key={n} style={{ position: 'absolute', left: n * 420 - 200, bottom: -h / 2, width: 620, height: h, borderRadius: '50%', background: tokens.line, opacity: 0.55 }} />
          })}
        </div>
        <div style={{ position: 'absolute', left: 0, top: 0, transform: `translateX(${-camera * 0.4 - t * 14}px)` }}>
          {sky && !layers && Array.from({ length: clouds }, (_, n) => (
            <div key={n} style={{ position: 'absolute', left: n * 520 + seeded(n, 5) * 200, top: 90 + seeded(n, 7) * (H * 0.28) }}>
              <div style={{ width: 190, height: 34, background: tokens.skeleton.base }} />
              <div style={{ width: 110, height: 34, background: tokens.skeleton.base, position: 'absolute', left: 40, top: -34 }} />
            </div>
          ))}
        </div>

        <div style={{ position: 'absolute', left: 0, bottom: ground, width: 0, height: 0, transform: `translateX(${-camera}px)` }}>
          {!tiles && Array.from({ length: bushes }, (_, n) => (
            <div key={n} style={{ position: 'absolute', left: n * 700 + seeded(n, 11) * 400, bottom: 0, opacity: 0.3 }}>
              <div style={{ width: 130, height: 30, background: tokens.border }} />
              <div style={{ position: 'absolute', left: 30, bottom: 30, width: 70, height: 26, background: tokens.border }} />
            </div>
          ))}
          {children}
        </div>

        {tiles ? (
          <div style={{ position: 'absolute', left: -tiles.size, right: -tiles.size, bottom: 0, height: ground, imageRendering: 'pixelated', backgroundImage: `url(${tiles.fill})`, backgroundSize: `${tiles.size}px ${tiles.size}px`, transform: `translateX(${-(camera % tiles.size)}px)` }}>
            <div style={{ height: tiles.size, backgroundImage: `url(${tiles.top})`, backgroundSize: `${tiles.size}px ${tiles.size}px`, backgroundRepeat: 'repeat-x' }} />
          </div>
        ) : (
          <div style={{ position: 'absolute', left: -96, right: -96, bottom: 0, height: ground, background: tokens.border, transform: `translateX(${-(camera % 96)}px)` }}>
            <div style={{ height: 22, background: tokens.data.afterBar }} />
            <div style={{ position: 'absolute', inset: '22px 0 0 0', opacity: 0.18, backgroundImage: `linear-gradient(90deg, ${tokens.bg.primary} 6px, transparent 6px), linear-gradient(${tokens.bg.primary} 6px, transparent 6px)`, backgroundSize: '96px 96px' }} />
          </div>
        )}

        {hud}
      </div>
    </Surface>
  )
}

// Place something in the world: x along the level, y up from the ground.
export function At({ x, y = 0, children, style }) {
  return <div style={{ position: 'absolute', left: x, bottom: y, ...style }}>{children}</div>
}

// Pixel art from text. Each character of `rows` is one pixel, coloured by `palette`;
// a dot is empty. Draw your own characters this way: no image files, and they take the theme.
export function Pixels({ rows, palette, size = 10 }) {
  const w = Math.max(...rows.map((r) => r.length))
  const cells = []
  rows.forEach((row, y) => {
    let x = 0
    while (x < row.length) {
      const c = row[x]
      let run = 1
      while (row[x + run] === c) run += 1
      if (palette[c]) cells.push(<rect key={`${x}-${y}`} x={x} y={y} width={run} height={1.02} fill={palette[c]} />)
      x += run
    }
  })
  return (
    <svg viewBox={`0 0 ${w} ${rows.length}`} width={w * size} height={rows.length * size} shapeRendering="crispEdges" style={{ display: 'block' }}>
      {cells}
    </svg>
  )
}

// An image placed as a sprite. Pixel art stays crisp at any size.
export function Sprite({ src, width, height, pixelated = true, style }) {
  return <img src={src} alt="" width={width} height={height} draggable={false} style={{ display: 'block', imageRendering: pixelated ? 'pixelated' : 'auto', ...style }} />
}

// The starter hero: a small long-necked dinosaur, 20 × 16 pixels.
const BODY = [
  '..............ggg...',
  '.............ggggg..',
  '.............ggegg..',
  '.............ggggg..',
  '.............gggg...',
  '............ggg.....',
  '............ggg.....',
  '....gggggggggggg....',
  '..gggggggggggggg....',
  '.ggggggggggggggg....',
  'gg.ggggggggggggg....',
  'g..gggggggggggg.....',
]
const LEGS = {
  idle: ['...ggg.....ggg......', '...ggg.....ggg......', '...ggg.....ggg......', '...gggg....gggg.....'],
  run0: ['...ggg.....ggg......', '..ggg.......ggg.....', '.ggg.........ggg....', '.gggg........gggg...'],
  run1: ['....ggg...ggg.......', '....ggg...ggg.......', '.....ggg.ggg........', '.....gggg.gggg......'],
  jump: ['...gggg....gggg.....', '....ggg.....ggg.....', '....................', '....................'],
}

// The hero at a moment of the level: <Hero {...L.at(t)} t={t} />
// Your own character: sprites={{ idle: '/hero/idle.png', run: ['/hero/run1.png', '/hero/run2.png'], jump: '/hero/jump.png' }}
// with every frame on the same canvas size, feet on the bottom edge. `width` sets its size.
export function Hero({ x, y, pose, t, size = 10, color = tokens.data.afterNum, sprites, width = 200 }) {
  const bob = pose === 'idle' ? Math.sin(t * 3) * 2 : 0
  if (sprites) {
    const run = [].concat(sprites.run ?? sprites.idle)
    const src = pose === 'run' ? run[Math.floor(t * 9) % run.length] : sprites[pose] ?? sprites.idle
    return <At x={x} y={y + bob}><Sprite src={src} width={width} /></At>
  }
  const legs = pose === 'run' ? LEGS[`run${Math.floor(t * 9) % 2}`] : LEGS[pose] ?? LEGS.idle
  return (
    <At x={x} y={y + bob}>
      <Pixels rows={[...BODY, ...legs]} size={size} palette={{ g: color, e: tokens.bg.primary }} />
    </At>
  )
}

// A block that jumps when the hero's head hits it at `bumpAt`, then goes quiet.
// With your own tiles: image="/tiles/block.png" usedImage="/tiles/used.png".
export function Block({ x, y, size = 120, bumpAt = Infinity, t, color = tokens.bg.primary, image, usedImage, children = '!' }) {
  const dy = Math.sin(Math.PI * span(t, bumpAt, bumpAt + 0.22)) * 28
  const used = t >= bumpAt
  if (image) return <At x={x} y={y + dy}><Sprite src={used ? usedImage ?? image : image} width={size} height={size} /></At>
  return (
    <At x={x} y={y + dy}>
      <div style={{
        width: size, height: size, display: 'grid', placeItems: 'center', boxShadow: hard,
        border: `6px solid ${INK}`, background: used ? tokens.line : color,
        color: INK, fontFamily: tokens.font.mono, fontWeight: 700, fontSize: size * 0.5, opacity: used ? 0.75 : 1,
      }}
      >
        {used ? '' : children}
      </div>
    </At>
  )
}

// A coin that spins until the hero takes it at `takenAt`, then rises and fades.
// With your own art: image="/tiles/coin.png", or a list of frames to flip through.
export function Coin({ x, y = 50, takenAt = Infinity, t, size = 56, image }) {
  const p = span(t, takenAt, takenAt + 0.4)
  const spin = Math.abs(Math.cos(t * 5 + x))
  const frames = Array.isArray(image) ? image : null
  if (frames) return <At x={x} y={y + p * 110} style={{ opacity: 1 - p }}><Sprite src={frames[Math.floor(t * 6 + x) % frames.length]} width={size} height={size} /></At>
  return (
    <At x={x} y={y + p * 110} style={{ opacity: 1 - p }}>
      {image ? <Sprite src={image} width={size} height={size} style={{ transform: `scaleX(${p > 0 ? 1 : 0.25 + spin * 0.75})` }} /> : null}
      <div hidden={Boolean(image)} style={{ width: size, height: size, borderRadius: '50%', background: tokens.text.eyebrow, border: `5px solid ${INK}`, transform: `scaleX(${p > 0 ? 1 : 0.25 + spin * 0.75})` }} />
    </At>
  )
}

// A spray of squares at one moment. The spread is seeded, so every render matches.
export function Burst({ x, y, at, t, n = 10, power = 1, color = tokens.text.eyebrow }) {
  const p = span(t, at, at + 0.7)
  if (p <= 0 || p >= 1) return null
  return (
    <At x={x} y={y}>
      {Array.from({ length: n }, (_, i) => {
        const angle = seeded(i, x) * Math.PI * 2
        const reach = (70 + seeded(i, 9) * 110) * power * easing.out(p)
        return <span key={i} style={{ position: 'absolute', width: 14, height: 14, background: color, left: 0, bottom: 0, transform: `translate(${Math.cos(angle) * reach}px, ${p * p * 90 - Math.sin(angle) * reach}px)`, opacity: 1 - p }} />
      })}
    </At>
  )
}

// Something that pops up out of a block at `at`: a card, a poster, a number.
// With `hold` it fades away that many seconds later, so it never trails across the screen.
export function Pop({ x, y, at, t, rise = 150, hold = Infinity, children }) {
  const p = span(t, at, at + 0.5)
  if (p <= 0 || t > at + hold + 0.3) return null
  const k = easing.back(p)
  return (
    <At x={x} y={y + rise * k} style={{ transform: `translateX(-50%) scale(${0.3 + 0.7 * k})`, transformOrigin: '50% 100%', opacity: span(t, at, at + 0.15) * (1 - span(t, at + hold, at + hold + 0.3)) }}>
      {children}
    </At>
  )
}

// A pixel-style card to put inside a <Pop>.
export function Card({ label, children }) {
  return (
    <div style={{ padding: '12px 24px', border: `6px solid ${INK}`, background: tokens.bg.primary, boxShadow: hard, textAlign: 'center', whiteSpace: 'nowrap' }}>
      <div style={{ fontFamily: tokens.font.mono, fontSize: 20, letterSpacing: '0.16em', textTransform: 'uppercase', color: tokens.text.muted }}>{label}</div>
      <div style={{ fontFamily: tokens.font.mono, fontWeight: 700, fontSize: 60, lineHeight: 1.1, color: tokens.data.afterNum }}>{children}</div>
    </div>
  )
}

// A finish pole. The flag climbs it from `at`.
// With your own art: sprites={{ pole: '/tiles/pole.png', flag: ['/tiles/flag1.png', '/tiles/flag2.png'], size: 96 }}
export function Flag({ x, at = Infinity, t, height = 460, sprites }) {
  const up = easing.out(span(t, at, at + 0.8)) * (height - 110)
  if (sprites) {
    const size = sprites.size ?? 96
    const flags = [].concat(sprites.flag)
    return (
      <At x={x} y={0}>
        <div style={{ width: size, height, backgroundImage: `url(${sprites.pole})`, backgroundSize: `${size}px ${size}px`, imageRendering: 'pixelated' }} />
        <Sprite src={flags[Math.floor(t * 5) % flags.length]} width={size} height={size} style={{ position: 'absolute', left: 0, bottom: up + 20 }} />
      </At>
    )
  }
  return (
    <At x={x} y={0}>
      <div style={{ width: 12, height, background: INK }} />
      <div style={{ position: 'absolute', left: 12, bottom: 20 + up, width: 110, height: 70, background: tokens.data.afterBar, border: `5px solid ${INK}` }} />
    </At>
  )
}
