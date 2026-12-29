# A film on the user's own voice

For a film carried by a recording the user made: a story, a poem, an essay, a walkthrough.
The recording comes first and the pictures follow it. Worked out on a one-minute narrated
film in December 2026.

## Order of work

1. **Script, then recording, then pictures.** Agree the words, let the user record them, and
   only then set times. Collect pictures while you wait. Never time scenes to a guess of how
   the words will be read.
2. **Bring the recording in:** `npm run voice -- <file>`. It takes any audio or video file and
   prints the pauses. Those are the places for cuts and breaths.
3. **Get the words' times** from the user's `.srt` if they have one, or make one with a speech
   model if one is at hand. Small mistakes in the words do not matter; what matters is when a
   line starts. Ask rather than transcribe the same take again and again.
4. **Give scenes their second** (below), build, and check with `npm run look`.
5. **Add breaths last,** when the pictures show where the film needs room.

## Times

Write every time in the recording's own seconds, as an audio player shows it:

```js
import { withVoice } from '../engine/voice'

export const scenes = withVoice([
  { id: 'opening', at: 0, bg, Component: Opening },
  { id: 'the-news', at: 7.9, bg, Component: News },
  { id: 'credits', dur: 4, bg, Component: Credits },   // after the voice: no `at`
])
```

A scene lasts until the next one starts, and the last one with an `at` ends with the
recording. For a beat inside a scene, `heard(12.4) - heard(7.9)` from `engine/voice` is the
scene time at which second 12.4 is heard. Effects (`sfx`) use scene time, as always.

## Breaths

`npm run voice -- --breath 7.8:0.6 --breath 50.1:0.7` holds the voice for 0.6 s at second 7.8
and 0.7 s at 50.1. Scenes and subtitles after a breath move by themselves. Each run with
`--breath` replaces the earlier ones, so give the whole list.

- Put one where a picture has to land without words: after a question, before the turn, before
  the last line. Two or three in a minute, 0.5 to 1 s each. More sounds like a broken file.
- The command says when a breath cuts into a word, and names the nearest pause.
- To hold the film before the voice begins, put a breath at 0.

## Subtitles

Put the `.srt` in `src/`, and in `src/deck.js`:

```js
import srt from './film.srt?raw'
// …
subtitles: srt,
```

- With a recording, its times are the recording's seconds, like everything else. Do not
  retime it for breaths.
- The recorder writes the same lines in the film's seconds beside the mp4, as
  `deck.subtitles.srt`: that is the one to upload. Do not import it back.
- `--no-subtitles` records a clean picture. Offer both when the film goes to YouTube.
- `subtitles: false` on a scene leaves them out where the line is already drawn in the picture.
- Look at the longest line on the busiest scene. Keep the bottom tenth of the frame clear.
- A voice in one language with subtitles in another is common: ask which languages, and
  whether anything written in the picture should mix them as the user speaks.

## Pictures under a voice

- **Show what the line does not say.** A picture that only repeats the sentence is a slide.
  Give each line one object or one act, and let it change while the line is spoken.
- **One place, not a row of slides.** When a film feels like empty cards, put the shots side by
  side in one wide picture and let the camera slide from one to the next.
- **One idea is one part.** A device the user liked (a chat, a phone, a map) carries one part of
  the film, not all of it.
- **Real speech in the picture.** Messages and signs use the languages and spellings the user
  and their friends use, mixed the way they mix them. Ask for examples.
- **Quiet effects under a voice,** and none on a line that has to be heard.
- **Ask who adds the music.** Some users want to do it themselves: then export the voice and
  the effects only.
- **When the subject is the user's own life,** keep their words as they are, suggest rather
  than correct, and leave the content of the film out of the description unless they put it in.

## Before handing over

`npm run look -- <seconds>` at the middle of every line, then record, then `npm run flash`.
Say that you have measured the sound but not heard it, and ask the user to listen once with
headphones for the breaths.
