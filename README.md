# Gertie

**Make a film by describing it.** Tell your AI agent the story. It plans the film with you,
writes every scene as code, checks its own work, and hands you a 60 fps mp4.

[![How I Met Wes Anderson: a short film made with Gertie](https://img.youtube.com/vi/OV3L2GXzuec/maxresdefault.jpg)](https://youtu.be/OV3L2GXzuec)

**[▶ Watch *How I Met Wes Anderson*](https://youtu.be/OV3L2GXzuec)**, a short film made with
Gertie. The curtain, the paper, the puppets' moves and the subtitles are React components,
drawn frame by frame. The film clips and pictures were placed in code too, and the music was
added in a video editor.

```bash
npx gertie init my-film
```

It makes slides, product demos, game-style levels and 3D scenes as well:

![Gertie: films and decks written as code. Starter scenes in seven styles: a product interface, a game level, 3D, charts and slides](docs/preview.jpg)

In 1914 Winsor McCay walked on stage, spoke to an animated dinosaur named Gertie, and she
answered on screen. It was the first animated presentation. This is a tool for making yours.

Gertie is two things in one package:

- **A base** — a React + Vite + Framer Motion project that plays live and records to mp4.
  It is more than slides:

  | | |
  |---|---|
  | **Slides** | titles, chapters, before → after numbers, bars, diagrams, self-drawing icons |
  | **Interfaces** | a product screen drawn in code: app shell, email thread, typing, a pointer that clicks, toggles |
  | **Worlds** | a side-scrolling level: a hero runs the story and every block gives up one number, with sound |
  | **3D** | three.js scenes with camera moves, and your own `.glb` models |
  | **Styles** | seven built in, or your own from five brand colours |
  | **Formats** | landscape, vertical and square |

- **A skill** — `SKILL.md` and `AGENTS.md` that teach Claude (or any coding agent) the deck
  types, the style catalog, scene recipes with real timings, the kits, and a look-and-fix
  loop.

You describe the film. The agent plans it, writes the scenes, looks at its own screenshots,
fixes what is off, and hands you an mp4.

## Start

```bash
npx gertie init my-deck --style ledger
cd my-deck
npm install
npm run dev
```

Open the folder in Claude Code and ask:

> Make a 60-second deck about our Q3 launch. Here are the numbers: …

Claude talks it through before building: it asks a few questions with suggested answers,
looks at your product and at reference films, shows a one-screen treatment, and then a
look test (two finished scenes, in one or more candidate looks) for you to pick from before
it builds the rest. Say "skip the questions" to go straight to building.

The skill is already in the project at `.claude/skills/gertie/`, so there is nothing more to
install. Other agents pick up the conventions from `AGENTS.md`.

### As a Claude Code plugin

To have the skill in every folder, including to start a deck from nothing:

```bash
claude plugin marketplace add yaddycomponents/Gertie-
claude plugin install gertie@gertie
```

Or from inside a Claude Code session:

```
/plugin marketplace add yaddycomponents/Gertie-
/plugin install gertie@gertie
```

Then ask for what you want: *"Make a 40-second launch film for our app."* Update later
with `claude plugin update gertie@gertie`.

## Styles

```bash
npx gertie styles
```

| Style | Mood |
|---|---|
| `ledger` | warm editorial — cream paper, dusty rose and sage, storybook serif |
| `signal` | light briefing — ivory paper, periwinkle accent, coral and sage verdicts |
| `slate` | dark editor — pastel ink on blue-grey slate, monospace, lilac accent |
| `neon` | light on black — glowing cyan line work, one reserved orange accent |
| `broadsheet` | newspaper — newsprint and black ink, yellow highlighter, one red mark |
| `recap` | loud year-in-review — deep violet, wide display type, yellow for the number |
| `storybook` | a tale at night — navy and candle gold, engraved capitals |

A style is one file in `src/themes/`. Change one line in `src/theme.js` and the whole deck
changes with it.

### Your own style

```bash
npx gertie theme acme --paper "#FFFFFF" --ink "#0F172A" --accent "#FF5A1F" \
  --display "Space Grotesk" --body "Inter"
```

Three colours are required (`--good` and `--bad` are optional). Every other token is derived
from them, the project switches to the new style, and a contrast report tells you whether
the text will be readable.

## Your own assets

The starter hero, blocks, coins and 3D shapes are drawn in code, so everything runs with no
files and takes the style's colours. Swap in your own whenever you like: sprite frames for
the hero, tiles for the blocks and the ground, scrolling backdrops, a `.glb` for the 3D
scene, a logo, sound effects, a music bed. Put them in `public/` and pass the paths in:
the scene's script and timing do not change, and a `<Wipe>` can play the same scene raw
and with art side by side. Use what you own or what is openly licensed.

## Inside a deck project

| Command | Does |
|---|---|
| `npm run dev` | live deck at `http://localhost:5173` |
| `npm run shots` | screenshot every scene → `out/shots/`, with an overflow and error report |
| `npm run shots -- world 1,3,5,8` | one scene at several seconds: a filmstrip → `out/shots/world/` |
| `npm run look -- 1,2.5,40` | stills at those seconds of the whole film, on one sheet |
| `npm run voice -- take.m4a` | use your own recording: the film takes its length from it |
| `npm run collide` | step every frame and report cards of one `data-group` that cover each other |
| `npm run flash` | read the recording frame by frame and report any part of the picture that blinks out |
| `npm run cover -- title 3.5` | draw one moment at twice the film's size, as `cover.png` |
| `npm run record` | export `deck.mp4` at the deck's format, with its sound |
| `npm run record -- --scene world` | export one scene, or a stretch with `--from 12 --to 20` |
| `npm run bits -- Silk` | add a [React Bits](https://reactbits.dev) component to your film, with its licence |
| `npm run smooth` | time every frame against 1/60 s, as a computer four times slower would |
| `npm run narrate -- --dry` | check narration timing against each scene |
| `npm run lint` | the usual, plus the house rules: scenes stay on the theme, nothing animates layout |
| `npm run build` | the usual |

| Key / action | Does |
|---|---|
| `→` · click · `PageDown` | next scene |
| `←` · Shift-click · `PageUp` | previous scene |
| `Space` | play / pause autoplay |
| `Home` / `End` | first / last scene |

| URL parameter | Does |
|---|---|
| `?play` | start in autoplay |
| `?scene=numbers` or `?scene=6` | open on a scene, by id or index |
| `?hold=1.4` | linger extra seconds on every scene |
| `?clean` | hide the progress dots and cursor |
| `?format=vertical` | preview another format (`landscape`, `vertical`, `square`) |
| `?t=3.2` | freeze clock-driven scenes at that second |

### How a deck is built

1. **Style — `src/themes/*.js`.** Colours, fonts, the type scale, radii, durations, easings.
2. **Presets — `src/motion.js`.** Entrance animations (`fadeUp`, `maskReveal`, `popIn`,
   `growX`, `drawIn`, `flash`, …) as functions you spread onto a `motion.*` element.
3. **Parts — `src/components/` and `src/kits/`.** Slide pieces, and the interface, world,
   3D, depth and recap kits.
4. **Scenes — `src/scenes/*.jsx`.** Arrange the parts. `src/scenes/index.js` lists them in
   play order, each with a duration and optional sound cues.

Anything that has to stay in step — a pointer and the button it presses, a hero and the
block it hits, a camera and its subject — is drawn from one scene clock, so any second of
the film can be reproduced and screenshotted exactly.

### Recording

```bash
npx playwright install chromium   # one-time: downloads the browser
npm run record
```

The recorder builds the deck, stops its clock, and moves it one frame at a time in headless
browsers, then mixes in the sound cues. Every frame is exact however long it takes to draw,
so nothing is dropped at 60 fps or on a machine with no graphics card. Scenes are shared
between several browsers, and the picture does not depend on how many. ffmpeg is bundled.

Everything drawn by React, Framer Motion, three.js, CSS and `<video>` follows that clock.
Animated GIFs and embedded pages do not: use a video or an image sequence instead.

| Option | Variable | Default | Does |
|---|---|---|---|
| `--out` | `OUT` | `deck.mp4` | output file |
| `--fps` | `FPS` | `deck.fps` (60) | frame rate |
| `--scene` | | | export one scene, by id or index |
| `--from`, `--to` | | | export a stretch, in seconds |
| `--workers` | `WORKERS` | up to 4 | browsers at once |
| `--tail` | `TAIL` | `1000` | extra milliseconds after the last scene |
| `--hold` | `HOLD` | `0` | extra seconds on every scene |
| `--silent` | `SILENT=1` | | leave the sound out |
| `--no-subtitles` | | | leave the subtitles out of the picture |

Set the format (`landscape`, `vertical`, `square`), the frame rate and a music bed in `src/deck.js`.

### Your own voice

```bash
npm run voice -- ~/Downloads/take-3.m4a     # bring it in and list its pauses
npm run voice -- --breath 7.8:0.6           # hold 0.6 s at second 7.8
```

Give each scene the second of the recording it starts on, and the film takes its length from
your voice:

```js
export const scenes = withVoice([
  { id: 'opening', at: 0, bg, Component: Opening },
  { id: 'the-news', at: 7.9, bg, Component: News },
])
```

A breath is filled with the sound of your room, and every scene and subtitle after it moves
by itself. For subtitles, import an `.srt` in `src/deck.js`; `npm run record` draws them in
the picture and saves a copy in the film's seconds, ready for YouTube.

### Narration (optional)

`src/narration.json` holds one line of voice-over per scene, keyed by scene `id`.

```bash
npm run narrate -- --dry
ELEVENLABS_API_KEY=... VOICE_ID=... npm run narrate
```

The second command calls the ElevenLabs API and writes one clip per scene to `out/vo/`.
The next `npm run record` mixes each clip in at the start of its scene.

## What the skill knows

| File | Holds |
|---|---|
| `SKILL.md` | the nine steps: talk, research, treatment, project, look test, beat sheet, build, look and fix, export |
| `references/brief.md` | the conversation before any code: what to ask, what to research, the treatment the user approves |
| `references/research.md` | the reference board: collecting frames, taking references apart, what to take and change |
| `references/design.md` | hierarchy, colour, type, layout and numbers, and the generated look to avoid |
| `references/craft.md` | colour ramps, depth and shadows, text over pictures, recreated product screens |
| `references/editing.md` | cuts, transitions, structure, and sound only when chosen |
| `references/deck-types.md` | ten kinds of deck and film, each with its arc, length and craft notes |
| `references/styles.md` | what makes each style itself, and how to make your own |
| `references/scenes.md` | about thirty slide archetypes with layout and timing |
| `references/kits.md` | the interface, world, 3D and sound kits, the scene clock, formats and assets |
| `references/principles.md` | how Gertie moves: wind up, land, settle, and the twelve principles of animation applied to films like these |
| `references/motion.md` | pacing rules, a timing table, and a list of things tried and rejected |
| `references/voice.md` | a film on your own recording: the order of work, breaths, subtitles, and what to show under a voice |
| `references/react-bits.md` | when to suggest a React Bits background or text effect, its licence, and how to add one to a film |
| `references/review.md` | how to read the screenshots and fix what fails |

## Changes and releases

What changed in each version is in [CHANGELOG.md](CHANGELOG.md).

A change that affects what ships (`cli.mjs`, `template/` or `plugin/`) comes with a
changeset: run `npx changeset`, pick patch, minor or major, and write one or two sentences
for the changelog. Commit the file it makes in `.changeset/` with the change.

Releases then run themselves from `main`:

1. Each push to `main` with changesets waiting opens or updates a **Release gertie** pull
   request that bumps the version in `package.json` and the plugin, and writes the
   changelog entry.
2. Merging that pull request publishes the version to npm (with provenance, and no stored
   token), tags `v<version>` and makes a GitHub release from the changelog entry.

## License

MIT — see [LICENSE](LICENSE). Fonts load from Google Fonts under open licences. The sound
effects in `public/sfx` are by Juhani Junkala, released under CC0. The numbers, names and
product in the starter deck are invented to show the parts.
