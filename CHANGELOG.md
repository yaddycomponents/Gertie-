# gertie

## 0.8.0

### Minor Changes

- 3d2c4b3: Make a film on your own recording, with subtitles, and 3D scenes that arrive on time.
  
  - `npm run voice -- <file>` brings in a recording, lists its pauses, and adds breaths where you want them (`--breath 7.8:0.6`), filled with the sound of the room. The live deck and the export play it.
  - `withVoice()` gives scenes their length from the recording: each names the second it starts on. Times are the recording's own seconds, so a breath moves everything after it by itself.
  - `deck.subtitles` draws an `.srt` file into the picture in the film's style. The recorder also saves it in the film's seconds beside the mp4, and `--no-subtitles` leaves it out of the picture.
  - `npm run look -- 1,2.5,40` puts stills at any seconds of the film on one sheet.
  - Fixed: a scene loaded on demand, as 3D scenes are, was empty for its first 0.3 s, and its first drawn frame was sometimes blank in an export.
  - New `references/voice.md`: the order of work for a narrated film, where breaths go, and what to show under a voice. The motion and editing guides gain rules on steady movement and on covers.

## 0.7.0

### Minor Changes

- b0fe809: A check for pictures that blink, a cover command, and rules from a narrated film.
  
  - `npm run flash` reads a recording frame by frame and reports any part of the picture that goes and comes straight back, with the second and a strip of the frames around it. Movement, cuts and subtitles are left alone.
  - `npm run cover -- <scene> <second>` draws one moment at twice the film's size, as a PNG or JPEG. Anything marked `data-cover-hide` is left out.
  - The guides now say where a chapter card belongs and how long it stays, how long a song may play with no voice, how to match music to a voice, to show the user's own pictures instead of redrawing them, and what to say before a film with other people's clips or songs is posted.

## 0.6.0

### Minor Changes

- 9a3c042: Films made as one continuous shot, and a check for cards that collide.
  
  - `npm run collide` steps through every frame and reports cards of the same `data-group` that cover each other, with the second, the pair and how deep. It follows turned and tilted cards.
  - New `references/continuous.md`: a film with no cuts, where each card comes out of a moving grid and goes back into it. How to build it, the numbers that felt right, and what went wrong on the way.
  - The guides now say how far words sit from their picture, how a row of pictures matches, where an effect belongs, to look at hand-overs, and how to act on a note: fix what was named, keep the thing, and look for the same fault everywhere.
- 9a3c042: The agent can bring in React Bits when a film needs it.
  
  - New `references/react-bits.md`: when to suggest a React Bits background or text effect, which ones work in a film, how to put them on the theme, and what their licence allows. Gertie includes none of their code.
  - `npm run bits -- <Name>` adds a component to your film with its licence and packages.
  - Exports step hand-written animation loops exactly once a frame. A loop that adds up time could run fast while a file loaded, a repeating timer could replay every turn it had missed, and a canvas that waits to be visible could stay blank.

## 0.5.0

### Minor Changes

- 3e939bf: Gertie has its own way of moving, at a strict 60 frames a second.
  
  - The house move: one lead a scene winds up, lands and settles, with timing set by its weight. New presets `land`, `windUp`, `jolt`, `arcIn`, `overlap` and `contact`, the `<Lead>` text part, and `weight` and `ease.fall` in every style. New `references/principles.md` applies the twelve principles of animation to films of type, screens and 3D.
  - `npm run lint` enforces the house rules: scenes name no colour, typeface or curve of their own, nothing animates layout, `filter` or `boxShadow`, and scenes use the scene clock instead of timers and random numbers. `npm run shots` reports a scene where two things land.
  - `npm run smooth` times every frame against 1/60 s, as a computer four times slower would see it. The depth, recap, interface and world kits no longer move anything by changing layout.
  - Films export at 60 fps unless `deck.fps` or `--fps` says otherwise.
  - `npm run record` steps the film one frame at a time instead of filming it in real time, so no frame is dropped or late, and a server without a graphics card gives smooth 3D. Scenes are shared between up to four browsers (`--workers`); how many makes no visible difference to the frames.
  - New options: `--scene <id>`, `--from` and `--to` export part of the film with its sound; `--fps`, `--out`, `--workers`, `--tail`, `--hold` and `--silent` join the environment variables.
  - `npm run shots` takes each shot at the exact second asked for, and no longer waits for scenes to play.
  - Exports are converted and tagged as BT.709, so brand colours match in players that expect it.
  - Every component on the scene clock shares one animation loop, and autoplay no longer drifts later with each scene.
  - A very short music loop no longer hangs the export.
  - Bars in the recap kit's `BarList` are in true proportion; the longest used to be cut to 85% while the others were not.

## 0.4.0

### Minor Changes

- 2f4e825: Deeper research and less bland frames.
  
  - New `references/research.md`: research is a reference board of 12–20 frames from 3–5 references (the named thing in its current edition, the best of the same kind, one from outside the genre), shown to the user and taken apart beat by beat: palette sampled from the frames, type, layout per beat, numbers, motion, tempo, texture and sound, ending in what to take and what to change. Every beat of the treatment names the device it borrows.
  - `npm run ref -- frames <video>`, `npm run ref -- board` and `npm run ref -- swatch <image>` pull stills from a video, tile the board, and sample colours; `references/` is git-ignored.
  - Design guide: a ranking shows its rank (a countdown or a clear number one, never five equal cards); textures stay quieter than content; every graphic in a frame, 3D and shaders included, uses one hue. Year in review gains a countdown device.
  - `npm run shots` counts the loud hues inside canvas and SVG graphics from the screenshot and reports more than two; text still fading in is no longer judged for contrast.
  - References the user sends (images, a design file, a video) are now the spec: the agent absorbs them before asking, catalogues every frame, measures the system (grid, type, palette, devices, rhythm), plays it back in a few lines, maps every beat to a reference frame, writes the style from it, and matches it in the look test with `npm run ref -- compare ours theirs`. It takes the system, never another brand's marks.
  - `npm run ref -- board` tiles story-shaped frames tall.

## 0.3.0

### Minor Changes

- 957fe66: Taste, editing and sound, so films stop looking generated.
  
  - `npm run shots` runs a taste check on every frame and names too many loud colours, multi-colour glows, frosted glass, wide-spaced or crushed type, and faint text.
  - New `references/design.md` (direction first, colour roles and one accent, type, layout, numbers, and the generated look with what to do instead) and `references/editing.md` (cuts on action, match cuts, transitions with a meaning, structure, and sound).
  - A new style-frame step: one finished scene is shown for approval before the whole film is built.
  - The brief asks about look and references, what material the user will send or wants found, and sound. Sound is opt-in: the shipped effects are game sounds for the world kit, and any other sound is the user's own or found with them under a readable licence.
  - The depth kit's `Backdrop` and `Bokeh` default to one colour; avatar initials pick a readable colour; ledger's eyebrow and sage figures are darkened to readable contrast.
- 8a2479c: Fixes from a real build of a year-in-review film.
  
  - The agent talks less: every message fits a phone screen, and the treatment is a short list with an example.
  - A named look ("like Wrapped") requires the user's reference or a search of the current edition, shown as images. Figma advice for limited plans.
  - The look test replaces the style frame: the two most different beats in one or more candidate looks, shown as a sheet before the rest is built.
  - Year in review gets a catalogue of devices and a rule against neighbouring scenes sharing a layout; styles gets grounds, "one accent per card" and a font substitution table with real width axes.
  - `npm run shots` now reports text cut off by its box, text drawn over text, one-word headline endings, and contrast against the actual pixels; skips invisible elements; and shoots a mid-motion filmstrip for scenes on the scene clock.
  - New recap kit (`Grain`, `Swirl`, `BigNum`, `Sticker`, `Confetti`, `BarList`, `TradingCard`), per-scene `ground` tokens with `useGround()`, and `transition: 'cut' | 'fade' | 'wipe'` in Stage.
  - `CountUp` takes `font` and `style`; `Kicker` takes `font`, `upper` and `track`; `MaskReveal` stops clipping once the headline has landed.
  - `npx gertie init` makes a git repository with a first commit.
  - Ledger's title, payoff, muted and sage colours, pills and feature subtitles reach readable contrast.
  - Design guide extended with hierarchy rules (grey first, weight and ink before size, three ink levels, self-explaining values), spacing from a scale with space between groups, line length and baselines, and colour on coloured grounds; new `references/craft.md` covers colour ramps, two-layer shadows and elevation, text over pictures, and recreated product screens.
  - `npm run shots` also reports grey or see-through text on a coloured ground, and more than four large type sizes in one frame.
  - Quiet text on title and payoff cards (`text.onDarkMuted`) is now a solid colour tinted toward the card in every style and in `gertie theme`; ledger's cards are deeper so their text reads.

## 0.2.5

### Patch Changes

- 0960475: The package now includes `CHANGELOG.md`, so what changed in each version is readable from npm and from `node_modules/gertie`.

## 0.2.4

### Patch Changes

- Published from GitHub Actions with npm trusted publishing: no npm token is stored, and every version carries a signed provenance statement.

## 0.2.3

### Patch Changes

- The skill now starts a new film as a conversation. It gets the idea in the user's words, asks a few rounds of questions with suggested answers, researches the product, reference films and a source for every fact, and shows a one-screen treatment for approval before any project or code exists. New `references/brief.md`.

## 0.2.2

### Patch Changes

- The Claude plugin lives in `plugin/` and holds instructions only, ready for the plugin directory. Adds a privacy page, a "what it connects to" section, and support and documentation links.

## 0.2.0

### Minor Changes

- First release as Gertie: `npx gertie init` scaffolds a film or deck project with seven built-in styles, `gertie theme` makes a style from brand colours, and the `gertie` skill and Claude Code plugin teach the agent how to plan, build, review and export.
