// The stage frame: the fixed-shape rectangle every scene is laid out in.

import { createContext, useContext } from 'react'

export const FORMATS = {
  landscape: [1920, 1080],
  vertical: [1080, 1920],
  square: [1080, 1080],
}

export const StageSize = createContext({ width: 1920, height: 1080 })

// The frame's own size: the format's pixels, whatever size it is shown at.
export const useStageSize = () => useContext(StageSize)

// The size of a Surface of the given design width, in its own units.
export function useSurface(width = 1920) {
  const s = useStageSize()
  return { W: width, H: (width * s.height) / s.width, scale: s.width / width }
}
