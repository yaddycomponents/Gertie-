import { lazy } from 'react'
import { tokens } from '../theme'
import TitleScene from './TitleScene'
import { ChapterBuild, ChapterData, ChapterBeyond } from './chapters'
import LayersScene from './LayersScene'
import GlyphsScene from './GlyphsScene'
import SkeletonScene from './SkeletonScene'
import NumbersScene from './NumbersScene'
import BarsScene from './BarsScene'
import StylesScene from './StylesScene'
import UiScene from './UiScene'
import WorldScene from './WorldScene'
import { L, worldDur } from './world.level'
import StatementScene from './StatementScene'
import FinScene from './FinScene'

// Loaded on demand, so three.js stays out of the first download.
// The 3D scene loads on demand, so decks without 3D never download three.js.
// `preload` on its entry fetches it while the earlier scenes play.
const loadSpace = () => import('./SpaceScene')
const SpaceScene = lazy(loadSpace)

// The deck, in play order.
//   id   — used by ?scene=<id>, npm run shots -- <id> and narration.json
//   bg   — tokens.bg.primary (page) · tokens.bg.title (contrast) · tokens.bg.alt (payoff)
//   dur  — seconds on screen during autoplay
//   sfx  — optional sound cues: [{ at: seconds, name: 'coin' }] plays public/sfx/coin.wav
//   transition — 'fade' (default), 'cut' (or cut: true) or 'wipe'
//   ground — a name from tokens.grounds, instead of bg, for a film that changes colour
//            every scene; the scene reads it with useGround() from engine/ground
export const scenes = [
  { id: 'title', bg: tokens.bg.title, dur: 6, Component: TitleScene },

  // — Part I: how it's built —
  { id: 'chapter-build', bg: tokens.bg.title, dur: 4.5, Component: ChapterBuild },
  { id: 'layers', bg: tokens.bg.primary, dur: 8, Component: LayersScene },
  { id: 'glyphs', bg: tokens.bg.primary, dur: 7.5, Component: GlyphsScene },
  { id: 'skeleton', bg: tokens.bg.primary, dur: 6.5, Component: SkeletonScene },

  // — Part II: showing numbers —
  { id: 'chapter-data', bg: tokens.bg.title, dur: 4.5, Component: ChapterData },
  { id: 'numbers', bg: tokens.bg.primary, dur: 8, Component: NumbersScene },
  { id: 'bars', bg: tokens.bg.primary, dur: 7.5, Component: BarsScene },

  // — Part III: beyond slides —
  { id: 'chapter-beyond', bg: tokens.bg.title, dur: 4.5, Component: ChapterBeyond },
  { id: 'styles', bg: tokens.bg.primary, dur: 11.5, Component: StylesScene },
  { id: 'ui', bg: tokens.bg.primary, dur: 13, Component: UiScene },
  { id: 'world', bg: tokens.bg.primary, dur: worldDur, sfx: L.cues, Component: WorldScene },
  { id: 'space', bg: tokens.bg.primary, dur: 10.5, preload: loadSpace, Component: SpaceScene },

  { id: 'statement', bg: tokens.bg.alt, dur: 5.5, Component: StatementScene },
  { id: 'fin', bg: tokens.bg.primary, dur: 6, Component: FinScene },
]
