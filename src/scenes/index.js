import { tokens } from '../theme'
import TitleScene from './TitleScene'
import { ChapterBuild, ChapterData } from './chapters'
import LayersScene from './LayersScene'
import GlyphsScene from './GlyphsScene'
import SkeletonScene from './SkeletonScene'
import NumbersScene from './NumbersScene'
import BarsScene from './BarsScene'
import StatementScene from './StatementScene'
import FinScene from './FinScene'

// The deck, in play order.
//   id   — used by ?scene=<id> and by narration.json
//   bg   — tokens.bg.primary (cream) · tokens.bg.title (rose) · tokens.bg.alt (sage)
//   dur  — seconds on screen during autoplay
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

  { id: 'statement', bg: tokens.bg.alt, dur: 5.5, Component: StatementScene },
  { id: 'fin', bg: tokens.bg.primary, dur: 6, Component: FinScene },
]
