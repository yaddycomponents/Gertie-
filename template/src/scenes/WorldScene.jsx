import { World, Hero, Block, Coin, Burst, Pop, Card, Flag } from '../kits/world'
import { follow } from '../kits/level'
import { useTime, span, easing } from '../engine/clock'
import { tokens } from '../theme'
import { L, VIEW, LENGTH, COINS, BLOCKS, FLAG } from './world.level'

const hudText = { fontFamily: tokens.font.mono, fontSize: 30, fontWeight: 700, letterSpacing: '0.12em', color: tokens.text.primary }

// A level instead of a slide: the hero runs the story, and each block it bumps gives up
// one number. The whole scene is drawn from the scene clock.
export default function WorldScene() {
  const t = useTime()
  const hero = L.at(t)
  const coins = COINS.filter((_, n) => t >= L.marks[`coin${n}`]).length
  const won = easing.back(span(t, L.marks.flag + 0.3, L.marks.flag + 0.8))

  const hud = (
    <>
      <div style={{ ...hudText, position: 'absolute', left: 60, top: 48, display: 'flex', alignItems: 'center', gap: 16 }}>
        <span style={{ width: 34, height: 34, borderRadius: '50%', background: tokens.text.eyebrow, border: `4px solid ${tokens.text.primary}` }} />
        × {String(coins).padStart(2, '0')}
      </div>
      <div style={{ ...hudText, position: 'absolute', right: 60, top: 48, color: tokens.text.muted }}>WORLD 1 · LAUNCH</div>
      {won > 0 && (
        <div style={{ position: 'absolute', left: 0, right: 0, top: 96, textAlign: 'center', transform: `scale(${won})` }}>
          <div style={{ fontFamily: tokens.font.display, fontWeight: tokens.font.displayWeight, fontSize: 104, lineHeight: 1, color: tokens.text.primary, textShadow: tokens.glow }}>Level complete</div>
          <div style={{ ...hudText, marginTop: 26, color: tokens.text.eyebrow }}>{COINS.length} COINS · {BLOCKS.length} BLOCKS · 0 SLIDES</div>
        </div>
      )}
    </>
  )

  return (
    <World t={t} view={VIEW} camera={follow(hero.x, VIEW, LENGTH)} length={LENGTH} hud={hud}>
      {COINS.map((x, n) => <Coin key={x} x={x} t={t} takenAt={L.marks[`coin${n}`]} />)}
      {COINS.map((x, n) => <Burst key={x} x={x + 28} y={90} at={L.marks[`coin${n}`]} t={t} n={6} power={0.6} />)}

      {/* Bursts first, so the squares pass behind the card and never cross its number. */}
      {BLOCKS.map((b, n) => <Burst key={`burst${b.x}`} x={b.x + 60} y={b.y + 130} at={L.marks[`bump${n}`]} t={t} n={12} />)}
      {BLOCKS.map((b, n) => (
        <Pop key={`pop${b.x}`} x={b.x + 60} y={b.y + 125} at={L.marks[`bump${n}`] + 0.08} t={t} rise={24} hold={1.7}>
          <Card label={b.label}>{b.value}</Card>
        </Pop>
      ))}
      {BLOCKS.map((b, n) => <Block key={b.x} x={b.x} y={b.y} t={t} bumpAt={L.marks[`bump${n}`]} />)}

      <Flag x={FLAG} t={t} at={L.marks.flag} height={270} />
      <Burst x={FLAG} y={250} at={L.marks.flag + 0.8} t={t} n={18} power={1.5} color={tokens.data.afterBar} />
      <Hero {...hero} t={t} />
    </World>
  )
}
