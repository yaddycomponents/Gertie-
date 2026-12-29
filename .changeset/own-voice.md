---
"gertie": minor
---

Make a film on your own recording, with subtitles, and 3D scenes that arrive on time.

- `npm run voice -- <file>` brings in a recording, lists its pauses, and adds breaths where you want them (`--breath 7.8:0.6`), filled with the sound of the room. The live deck and the export play it.
- `withVoice()` gives scenes their length from the recording: each names the second it starts on. Times are the recording's own seconds, so a breath moves everything after it by itself.
- `deck.subtitles` draws an `.srt` file into the picture in the film's style. The recorder also saves it in the film's seconds beside the mp4, and `--no-subtitles` leaves it out of the picture.
- `npm run look -- 1,2.5,40` puts stills at any seconds of the film on one sheet.
- Fixed: a scene loaded on demand, as 3D scenes are, was empty for its first 0.3 s, and its first drawn frame was sometimes blank in an export.
- New `references/voice.md`: the order of work for a narrated film, where breaths go, and what to show under a voice. The motion and editing guides gain rules on steady movement and on covers.
