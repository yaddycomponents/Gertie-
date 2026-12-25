---
"gertie": minor
---

A check for pictures that blink, a cover command, and rules from a narrated film.

- `npm run flash` reads a recording frame by frame and reports any part of the picture that goes and comes straight back, with the second and a strip of the frames around it. Movement, cuts and subtitles are left alone.
- `npm run cover -- <scene> <second>` draws one moment at twice the film's size, as a PNG or JPEG. Anything marked `data-cover-hide` is left out.
- The guides now say where a chapter card belongs and how long it stays, how long a song may play with no voice, how to match music to a voice, to show the user's own pictures instead of redrawing them, and what to say before a film with other people's clips or songs is posted.
