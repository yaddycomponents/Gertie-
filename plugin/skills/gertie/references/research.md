# Research: a reference board, not a list of adjectives

Shallow research produces the average film: "recaps use gradients and bold type". Real
research takes a reference apart until you can say how each of its frames is built, and
then decides what this film takes and what it changes. It costs twenty minutes and saves
the rebuilds that come from guessing.

## 1. Collect frames, not links

Gather twelve to twenty still frames from three to five references, and save each as an
image in `references/` with its source in the file name or a `sources.md` beside it.

- **The thing they named, in its current edition.** Its official page or newsroom post, a
  case study by the studio that made it, its launch video (`npm run ref -- frames
  film.mp4 2` pulls a still every 2 seconds into `references/`), or a design kit the
  user sent.
- **Two or three of the same kind** made well: other recaps, launch films or explainers from
  products known for design.
- **One from outside the genre,** so the film does not land on the genre's average: an
  editorial magazine spread, sports broadcast graphics, a music visualiser, a museum
  poster series, a transit map. Choose one whose quality the direction needs (pace,
  typography, colour, data).

When you cannot open a video, search for its stills, its case study or its press kit.
Never describe a reference you have not seen.

## 2. Make the board and show it

Tile the frames into one sheet and show it to the user before proposing anything:

```bash
npm run ref -- board          # every image in references/ → references/board.jpg
```

`references/` is git-ignored: the frames are study material and never ship with the film.
If there is no project yet, create it now to hold the board (see the skill's opening);
no scene is written until the treatment is approved.

Ask which frames are closest to what they want. Their picks narrow the direction faster
than any question in words.

## 3. Take each reference apart

For every reference, write one short block in `references/notes.md`:

| Look at | Write down |
|---|---|
| **Palette** | the ground, the ink, the accent, sampled from the frames as hex (not guessed), and how many colours one frame holds |
| **Type** | the families or their nearest open match, weight, width, case, how big the hero figure is against the frame |
| **Layout per beat** | how a big number, a list, a comparison and a quote are each arranged; where the empty space sits |
| **Numbers** | how a figure is framed: unit, comparison, a playful unit, a countdown |
| **Motion** | how things enter, what moves while the viewer reads, how one card becomes the next |
| **Tempo** | seconds per card and per film, counted from the video when you have it |
| **Texture** | grain, shapes, photography, illustration; how loud against the content |
| **Sound** | music, effects, silence, and where the music turns |

Sample colours from the frame itself, not by eye: `npm run ref -- swatch
references/frame.jpg` prints its main colours with their share of the frame, and
`npm run ref -- swatch references/frame.jpg 400:300:100:80` samples one region
(width:height:x:y).

## 4. Decide what to take and what to change

End the notes with two short lists:

- **Take:** the devices this film borrows, each tied to a beat ("the list beat counts down
  5 → 1 like reference B, number one held alone").
- **Change:** what this film does differently, so it is its own: the palette from the
  user's brand, the outside reference's type, a different ending. Borrow structure and
  craft; never another brand's logo, artwork, characters or exact layouts.

## Done when

- the board is made and the user has seen it;
- every reference has its block of notes, with sampled colours and counted tempo where a
  video exists;
- every beat in the treatment names the device it uses and where it comes from;
- the direction sentence names a source more specific than a genre.
