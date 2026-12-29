import voice from './voice.json'

// Deck-wide settings.
export const deck = {
  // landscape 1920×1080 · vertical 1080×1920 · square 1080×1080
  format: 'landscape',
  // Frames a second in the exported film. 60 is the house rate: at 30, a fast move breaks
  // into separate pictures.
  fps: 60,
  // A looping bed under the whole film, or null: { src: '/audio/music.mp3', gain: 0.3, fade: 1.2 }
  music: null,
  // Your own recording, once `npm run voice -- <file>` has filled src/voice.json. Scenes take
  // their lengths from it: see withVoice() in engine/voice.js.
  voice,
  // Subtitles in the picture, from an .srt file: import srt from './film.srt?raw', then
  // subtitles: srt. The recorder also saves them beside the mp4, in
  // the film's seconds, for YouTube.
  subtitles: null,
}
