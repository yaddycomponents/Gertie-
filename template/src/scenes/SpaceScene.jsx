import Diamond from '../components/Diamond'
import { Kicker, MaskReveal, Line } from '../components/Text'
import { Space, Move } from '../kits/three'
import { seeded } from '../engine/clock'
import { tokens } from '../theme'

// The camera's path: an establishing orbit, a pass round the far side, then a push-in.
const SHOTS = [
  { t: 0, pos: [8, 5.5, 10], look: [0, 0.4, 0] },
  { t: 3, pos: [-6.5, 2.8, 8.5], look: [0, 0.5, 0] },
  { t: 6.5, pos: [0.5, 2, 8.6], look: [0, 0.6, 0] },
  { t: 9.5, pos: [3.6, 2.6, 8], look: [0, 0.6, 0] },
]

// Three slabs that start as one block and lift apart: the deck's three layers.
const LAYERS = [
  { name: 'Style', color: tokens.data.beforeBar, y: -0.8 },
  { name: 'Presets', color: tokens.text.eyebrow, y: 0 },
  { name: 'Scenes', color: tokens.data.afterBar, y: 0.8 },
]

const ACTORS = [
  { x: -1, shape: <boxGeometry args={[0.5, 0.5, 0.5]} />, at: 3.4 },
  { x: 0, shape: <coneGeometry args={[0.34, 0.66, 5]} />, at: 3.7 },
  { x: 1, shape: <sphereGeometry args={[0.31, 24, 16]} />, at: 4 },
]

const DRIFT = Array.from({ length: 14 }, (_, n) => ({
  at: [(seeded(n, 2) - 0.5) * 22, (seeded(n, 3) - 0.3) * 7, -3 - seeded(n, 4) * 14],
  size: 0.25 + seeded(n, 5) * 0.5,
}))

// The same three layers as the 2D scene, with a camera moving through them.
export default function SpaceScene() {
  return (
    <div style={{ position: 'absolute', inset: 0 }}>
      <Space shots={SHOTS}>
        {LAYERS.map((layer) => (
          <Move key={layer.name} pos={[[0.9, [0, layer.y * 0.2, 0]], [2.3, [0, layer.y, 0]]]}>
            <mesh>
              <boxGeometry args={[3.6, 0.2, 2.3]} />
              <meshStandardMaterial color={layer.color} roughness={0.45} metalness={0.05} />
            </mesh>
          </Move>
        ))}

        {ACTORS.map((actor) => (
          <Move key={actor.x} at={[actor.x, 1.3, 0]} scale={[[actor.at, 0], [actor.at + 0.45, 1]]} spin={0.7} bob={0.05} phase={actor.x}>
            <mesh>
              {actor.shape}
              <meshStandardMaterial color={tokens.text.primary} roughness={0.35} />
            </mesh>
          </Move>
        ))}

        {DRIFT.map((d, n) => (
          <Move key={n} at={d.at} spin={0.15 + seeded(n, 6) * 0.3} bob={0.25} phase={n}>
            <mesh>
              <icosahedronGeometry args={[d.size, 0]} />
              <meshStandardMaterial color={tokens.line} roughness={0.8} flatShading />
            </mesh>
          </Move>
        ))}
      </Space>

      <div style={{ position: 'absolute', left: 0, right: 0, top: '7cqh', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1.2cqw' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <Diamond size={8} color={tokens.text.eyebrow} delay={0.3} />
          <Kicker delay={0.2}>3D kit · the clock moves the camera</Kicker>
          <Diamond size={8} color={tokens.text.eyebrow} delay={0.3} />
        </div>
        <MaskReveal delay={0.35} size={tokens.type.h2}>The same layers, in space</MaskReveal>
      </div>

      <div style={{ position: 'absolute', left: 0, right: 0, bottom: '6cqh', display: 'flex', justifyContent: 'center', gap: '3cqw' }}>
        {LAYERS.map((layer, n) => (
          <div key={layer.name} style={{ display: 'flex', alignItems: 'center', gap: '0.8cqw' }}>
            <Diamond size={12} color={layer.color} delay={2.4 + n * 0.2} />
            <Line delay={2.4 + n * 0.2} size={tokens.type.rowLabel}>{layer.name}</Line>
          </div>
        ))}
      </div>
    </div>
  )
}
