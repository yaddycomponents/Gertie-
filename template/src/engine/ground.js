// Grounds: a per-scene background with its own accent, for films that change colour every
// scene (a recap, a story). A style lists them once:
//
//   overrides: { grounds: { wine: { bg: '#3b0f2a', accent: '#ff8ad8' }, forest: { bg: '#0f2e22', accent: '#c6f432' } } }
//
// a scene names one, `{ id: 'speed', ground: 'forest', … }`, and reads it with
// useGround(). Scenes then use roles (ground.bg, ground.accent, ground.ink), never colour
// names, so a new style file restyles the whole film without touching a scene.
import { createContext, useContext } from 'react'
import { tokens } from '../theme'

export const GroundContext = createContext(null)

// The ground a scene was registered with, or the style's page colours when it has none.
export const groundFor = (scene) => {
  const g = scene.ground ? tokens.grounds?.[scene.ground] : null
  if (scene.ground && !g) console.error(`Scene "${scene.id}" names ground "${scene.ground}", which the style does not define in tokens.grounds.`)
  return {
    bg: g?.bg ?? scene.bg ?? tokens.bg.primary,
    accent: g?.accent ?? tokens.text.eyebrow,
    ink: g?.ink ?? (g ? tokens.text.onDark : tokens.text.primary),
  }
}

export const useGround = () => useContext(GroundContext) ?? groundFor({})
