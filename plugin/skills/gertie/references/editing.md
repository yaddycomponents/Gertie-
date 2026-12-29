# Editing: cuts, transitions and sound

A film is edited, not just animated. The same scenes feel slow or sharp depending on where
they cut, how one becomes the next, and what the viewer hears.

## Cuts

- **The cut is the default.** Most scene changes are straight cuts (`cut: true`), with the
  new scene bringing its own entrance. A transition is a sentence; a cut is a comma.
- **Cut on action.** Cut while something is moving (a card sliding, a number rolling, the
  camera pushing) and continue the motion on the other side. A cut between two still
  frames feels like a slide change.
- **Match cut.** End one scene on a shape, colour or position the next one starts from: a
  ring becomes a dial, a dot becomes a map pin, a headline's last word becomes the next
  title. It is the cheapest way to make a film feel designed.
- **Cut before the viewer is done.** Leave a scene a beat before its content is fully used
  up (but after the main figure has been read: see the holds in motion.md).
- **Vary the length.** Three scenes of the same length in a row is a metronome. Alternate
  long and short; let one moment hold longer than feels safe.

## Transitions

Use one when it says something the cut cannot, and use the same one for the same meaning
all film long.

| Transition | Says | Use for |
|---|---|---|
| Straight cut | next | almost everything |
| Push or wipe in one direction | onward, the next chapter | chapter changes, in story order |
| Before/after wipe (`Wipe` in the depth kit) | this became that | a change shown on the same picture |
| Camera move through the frame (zoom into a part) | look closer | going from the whole to a detail |
| Hold on a colour field, then reveal | pause, here is the point | the one payoff of the film |
| Cross-fade | time passing, softly | rarely, between two calm scenes |
| Cards travel into a moving grid and the next come out ([continuous.md](continuous.md)) | these all belong together | a ranking or a year in pictures, as the whole film's way of moving |

Set it per scene with `transition: 'cut' | 'fade' | 'wipe'` (kits.md, "Transitions and
grounds"). The default fade-and-slide suits a live deck and is too soft for most films:
cut by default, and wipe between chapters. Avoid spins, flips, page curls, glitch effects and a different
transition per scene: each one draws attention to the edit instead of the story.

## Structure

- **Purpose in the first five seconds.** The opening states what this is and why to keep
  watching, in pictures more than words.
- **Three movements.** Problem or setting, the turn (the product, the year's work, the
  change), the payoff and the one action. A recap follows the same shape: where we
  started, what we did, what it added up to.
- **Chapter cards are pauses.** Use them to reset the eye between movements, never between
  every scene. One belongs only where the subject changes, and never straight after the
  film's title: two title cards in a row stop a story that has not started. In a narrated
  film about 3 s without the voice is enough: the title stands still for a second or more,
  and moves in and out over the scenes on either side of it.
- **Do not play a scene twice.** Showing an earlier scene again near the end reads as a
  repeat, not as an echo. Bring back one object from it, or gather everything the film has
  shown into one new picture.
- **End on the payoff, then stop.** One closing frame with the line and the action, held
  long enough to read twice. No credits roll unless a licence requires it.

## Covers

- **One word or one object.** Try the title alone in the film's own material before adding a
  character, a line or a scene. Each thing added makes the word smaller on a phone.
- Draw the landscape and the portrait cover separately; a crop of one is not the other.

## Sound

Sound is part of the edit, and it is opt-in: a film has no effects and no music unless the
user chose them in the treatment.

- **Ask what they want.** Silent with captions (most social posts play muted), a music bed,
  effects, a voice, or a mix. Ask whether they have music or effects of their own.
- **The shipped effects** (`public/sfx/`) are retro game sounds, made for the world kit's
  coins and jumps. Use them in a game-style scene only. Never add them to a product film,
  a recap or a deck by default.
- **When they have no sound and want some,** find it with them. Search for sounds that fit
  the direction from libraries that publish a clear licence for commercial use, and list
  each candidate with its name, source page, licence and length. Download only the ones
  the user says yes to, keep each file's licence beside it in `public/audio/` or
  `public/sfx/`, and credit them on the last scene when the licence asks for credit.
  Never download a sound whose licence you could not read.
- **Music leads the cut.** When there is music, cut on its beats: give scenes a whole
  number of beats, put the biggest change on the downbeat after a build, and let the
  music land before the end card rather than fading under it.
- **A song with no voice over it is short.** About 7 s each when several follow one another:
  enough to know the song, and the story is not kept waiting. Start on the line people
  know, and let the last one ring on into the next scene.
- **Match music by loudness, not by peaks.** Released songs are mastered far louder than a
  voice, often by 10 dB. Measure both (`ffmpeg -i <file> -af ebur128 -f null -`), bring a
  song that plays alone to the voice's level, and put music under speech well below it.
- **The user's own recording** sets the film's length and cuts: see [voice.md](voice.md).
- **Sound leads picture.** An effect or the music change can arrive a few frames before
  the cut it belongs to; the viewer hears the turn and the picture confirms it.
- **Fewer, quieter effects.** One for each moment that matters (a click on the control
  that changes, a soft hit on the payoff), not one for every element that appears.
